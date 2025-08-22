//! # Pet Battles Pallet
//!
//! This pallet manages the core blockchain logic for competitive Pet NFT battles
//! within the CritterCraft ecosystem. It handles battle registration, initiation,
//! and crucially, the secure reporting and verification of off-chain battle outcomes.
//! Rewards (XP, PTCN) are distributed based on these outcomes.
//!
//! Meticulously crafted to align with The Architect's vision for
//! modularity, scalability, and robust operation of the CritterCraft digital ecosystem.

#![cfg_attr(not(feature = "std"), no_std)] // No standard library for Wasm compilation

// Re-export pallet items so that they can be accessed from the crate namespace.
pub use pallet::*;

// --- FRAME Pallet Imports ---
#[frame_support::pallet]
pub mod pallet {
    use frame_support::{
        dispatch::DispatchResult,
        pallet_prelude::*, // Provides common types and macros for pallets
        traits::{Currency, Get}, // Currency for PTCN, Get for constants
    };
    use frame_system::{
        pallet_prelude::*, // Provides types like BlockNumberFor, AccountId, OriginFor
    };
    use scale_info::TypeInfo; // For `TypeInfo` derive macro
    use sp_runtime::SaturatedFrom; // For saturating arithmetic
    use frame_support::log; // Correct way to import Substrate's logging macro

    // --- CritterCraft Shared Traits & Types ---
    use crittercraft_traits::{
        SharedNftManager as NftManager,
        DnaHashType,
        PetId,
        SpeciesType,
    };
    use pallet_oracle::Oracle as OracleManager;

    // --- Pallet Type Aliases ---
    pub type BattleId = u32;
    pub(crate) type BalanceOf<T> = <<T as Config>::Currency as Currency<<T as frame_system::Config>::AccountId>>::Balance;

    // --- Enum Definitions ---
    #[derive(Clone, Encode, Decode, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen, Default)]
    pub enum BattleStatus {
        #[default]
        PendingMatch,
        InProgress,
        Concluded,
        Aborted,
    }

    // --- Struct Definitions ---
    #[derive(Clone, Encode, Decode, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen)]
    #[scale_info(skip_type_params(T))]
    pub struct BattleDetails<AccountId, PetId, BlockNumber> {
        pub battle_id: BattleId,
        pub player1: AccountId,
        pub pet1_id: PetId,
        pub player2: Option<AccountId>,
        pub pet2_id: Option<PetId>,
        pub status: BattleStatus,
        pub winner: Option<AccountId>,
        pub loser: Option<AccountId>,
        pub winning_pet: Option<PetId>,
        pub losing_pet: Option<PetId>,
        pub initiated_block: BlockNumber,
        pub concluded_block: Option<BlockNumber>,
        pub battle_log_hash: Option<DnaHashType>,
    }

    // --- Pallet Configuration Trait ---
    #[pallet::config]
    pub trait Config: frame_system::Config {
        type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;
        type Currency: Currency<Self::AccountId>;
        type PetId: Parameter + Member + Copy + MaybeSerializeDeserialize + MaxEncodedLen + Default + Ord + 'static;
        type NftHandler: NftManager<Self::AccountId, Self::PetId>;
        type OracleHandler: OracleManager<Self::AccountId>;

        #[pallet::constant]
        type BattleRewardAmount: Get<BalanceOf<Self>>;
        #[pallet::constant]
        type MaxBattleTurns: Get<u32>;
    }

    // --- Pallet Definition ---
    #[pallet::pallet]
    #[pallet::generate_store(pub(super) trait Store)]
    pub struct Pallet<T>(_);

    // --- Pallet Storage Items ---
    #[pallet::storage]
    #[pallet::getter(fn next_battle_id)]
    pub(super) type NextBattleId<T: Config> = StorageValue<_, BattleId, ValueQuery>;

    #[pallet::storage]
    #[pallet::getter(fn battles)]
    pub(super) type Battles<T: Config> = StorageMap<
        _,
        Blake2_128Concat,
        BattleId,
        BattleDetails<T::AccountId, T::PetId, BlockNumberFor<T>>,
    >;

    #[pallet::storage]
    #[pallet::getter(fn pet_in_battle)]
    pub(super) type PetInBattle<T: Config> = StorageMap<_, Blake2_128Concat, T::PetId, BattleId>;

    // --- Pallet Events ---
    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        BattleRegistered { battle_id: BattleId, player: T::AccountId, pet_id: T::PetId },
        BattleInitiated {
            battle_id: BattleId,
            player1: T::AccountId,
            pet1_id: T::PetId,
            player2: T::AccountId,
            pet2_id: T::PetId,
        },
        BattleConcluded {
            battle_id: BattleId,
            winner_account: T::AccountId,
            winner_pet_id: T::PetId,
            loser_account: T::AccountId,
            loser_pet_id: T::PetId,
            battle_log_hash: Option<DnaHashType>,
        },
        BattleInitiationFailed { battle_id: BattleId, reason: DispatchError },
        PetFledBattle { battle_id: BattleId, pet_id: T::PetId, account_id: T::AccountId },
    }

    // --- Pallet Errors ---
    #[pallet::error]
    pub enum Error<T> {
        PetAlreadyInBattle,
        NotNftOwnerOrNftNotFound,
        NftNotEligibleForBattle,
        BattleIdOverflow,
        BattleNotFound,
        BattleAlreadyConcluded,
        BattleNotPending,
        InvalidBattleParticipants,
        RewardDistributionFailed,
        CannotBattleSelf,
        BattleNotInProgress,
        PetNotInBattle,
    }

    // --- Pallet Extrinsics ---
    #[pallet::call]
    impl<T: Config> Pallet<T> {
        #[pallet::call_index(0)]
        #[pallet::weight(Weight::from_parts(10_000, T::DbWeight::get().reads(2).writes(2)))]
        pub fn register_for_battle(
            origin: OriginFor<T>,
            pet_id: T::PetId,
        ) -> DispatchResult {
            let player1 = ensure_signed(origin)?;

            ensure!(!<PetInBattle<T>>::contains_key(&pet_id), Error::<T>::PetAlreadyInBattle);

            let owner = T::NftHandler::owner_of(&pet_id).ok_or(Error::<T>::NotNftOwnerOrNftNotFound)?;
            ensure!(owner == player1, Error::<T>::NotNftOwnerOrNftNotFound);

            ensure!(T::NftHandler::is_transferable(&pet_id), Error::<T>::NftNotEligibleForBattle);

            let battle_id = NextBattleId::<T>::try_mutate(|id| -> Result<BattleId, DispatchError> {
                let current_id = *id;
                *id = id.checked_add(1).ok_or(Error::<T>::BattleIdOverflow)?;
                Ok(current_id)
            })?;

            let battle_details = BattleDetails {
                battle_id,
                player1: player1.clone(),
                pet1_id: pet_id,
                player2: None,
                pet2_id: None,
                status: BattleStatus::PendingMatch,
                winner: None,
                loser: None,
                winning_pet: None,
                losing_pet: None,
                initiated_block: frame_system::Pallet::<T>::block_number(),
                concluded_block: None,
                battle_log_hash: None,
            };

            <Battles<T>>::insert(battle_id, battle_details);
            <PetInBattle<T>>::insert(&pet_id, battle_id);

            Self::deposit_event(Event::BattleRegistered { battle_id, player: player1, pet_id });
            Ok(())
        }

        #[pallet::call_index(1)]
        #[pallet::weight(Weight::from_parts(10_000, T::DbWeight::get().reads(6).writes(5)))]
        pub fn initiate_battle(
            origin: OriginFor<T>,
            battle_id: BattleId,
            player2: T::AccountId,
            pet2_id: T::PetId,
        ) -> DispatchResult {
            let player1 = ensure_signed(origin)?;

            <Battles<T>>::try_mutate(battle_id, |battle_opt| -> DispatchResult {
                let battle = battle_opt.as_mut().ok_or(Error::<T>::BattleNotFound)?;

                ensure!(battle.status == BattleStatus::PendingMatch, Error::<T>::BattleNotPending);
                ensure!(player1 == battle.player1, Error::<T>::InvalidBattleParticipants);

                ensure!(player2 != player1, Error::<T>::CannotBattleSelf);
                ensure!(pet2_id != battle.pet1_id, Error::<T>::CannotBattleSelf);

                let owner2 = T::NftHandler::owner_of(&pet2_id).ok_or(Error::<T>::NotNftOwnerOrNftNotFound)?;
                ensure!(owner2 == player2, Error::<T>::NotNftOwnerOrNftNotFound);

                ensure!(!<PetInBattle<T>>::contains_key(&pet2_id), Error::<T>::PetAlreadyInBattle);
                ensure!(T::NftHandler::is_transferable(&pet2_id), Error::<T>::NftNotEligibleForBattle);

                T::NftHandler::lock_nft(&player1, &battle.pet1_id)?;
                T::NftHandler::lock_nft(&player2, &pet2_id)?;

                let pet1_id_clone = battle.pet1_id;

                battle.player2 = Some(player2.clone());
                battle.pet2_id = Some(pet2_id);
                battle.status = BattleStatus::InProgress;
                battle.initiated_block = frame_system::Pallet::<T>::block_number();

                <PetInBattle<T>>::insert(&pet2_id, battle_id);

                T::OracleHandler::create_oracle_request(battle_id)?;

                Self::deposit_event(Event::BattleInitiated {
                    battle_id,
                    player1,
                    pet1_id: pet1_id_clone,
                    player2,
                    pet2_id,
                });

                Ok(())
            })?;

            Ok(())
        }
        
        #[pallet::call_index(2)]
        #[pallet::weight(Weight::from_parts(10_000, T::DbWeight::get().reads(2).writes(2)))]
        pub fn flee_battle(
            origin: OriginFor<T>,
            pet_id: T::PetId,
        ) -> DispatchResult {
            let fleer_account = ensure_signed(origin)?;

            let battle_id = <PetInBattle<T>>::get(&pet_id).ok_or(Error::<T>::PetNotInBattle)?;
            
            <Battles<T>>::try_mutate(battle_id, |battle_opt| -> DispatchResult {
                let battle = battle_opt.as_mut().ok_or(Error::<T>::BattleNotFound)?;

                ensure!(battle.status == BattleStatus::InProgress, Error::<T>::BattleNotInProgress);

                let (fleeing_pet_actual, fleeing_owner_actual, other_pet, other_owner) = {
                    if battle.pet1_id == pet_id && battle.player1 == fleer_account {
                        (battle.pet1_id, battle.player1.clone(), battle.pet2_id.unwrap(), battle.player2.clone().unwrap())
                    } else if battle.pet2_id.map_or(false, |p_id| p_id == pet_id) && battle.player2.as_ref() == Some(&fleer_account) {
                        (battle.pet2_id.unwrap(), battle.player2.clone().unwrap(), battle.pet1_id, battle.player1.clone())
                    } else {
                        return Err(Error::<T>::NotNftOwnerOrNftNotFound.into());
                    }
                };

                battle.status = BattleStatus::Aborted;
                battle.winner = Some(other_owner.clone());
                battle.winning_pet = Some(other_pet);
                battle.loser = Some(fleeing_owner_actual.clone());
                battle.losing_pet = Some(fleeing_pet_actual);
                battle.concluded_block = Some(frame_system::Pallet::<T>::block_number());

                T::NftHandler::unlock_nft(&fleeing_owner_actual, &fleeing_pet_actual)?;
                T::NftHandler::unlock_nft(&other_owner, &other_pet)?;

                <PetInBattle<T>>::remove(&fleeing_pet_actual);
                <PetInBattle<T>>::remove(&other_pet);

                Self::deposit_event(Event::PetFledBattle { battle_id, pet_id, account_id: fleer_account });

                Ok(())
            })?;

            Ok(())
        }
    }
}

impl<T: Config> pallet_oracle::BattleManager<T::AccountId, T::PetId, BalanceOf<T>> for Pallet<T> {
    fn report_battle_outcome(battle_id: BattleId, winner_pet_id: T::PetId, battle_log_hash: Option<DnaHashType>) -> DispatchResult {
        <Battles<T>>::try_mutate(battle_id, |battle_opt| -> DispatchResult {
            let battle = battle_opt.as_mut().ok_or(Error::<T>::BattleNotFound)?;

            ensure!(battle.status == BattleStatus::InProgress, Error::<T>::BattleNotInProgress);

            let (winner_account, loser_account, loser_pet_id) = {
                if battle.pet1_id == winner_pet_id {
                    (battle.player1.clone(), battle.player2.clone().unwrap(), battle.pet2_id.unwrap())
                } else if battle.pet2_id.map_or(false, |id| id == winner_pet_id) {
                    (battle.player2.clone().unwrap(), battle.player1.clone(), battle.pet1_id)
                } else {
                    return Err(Error::<T>::InvalidBattleParticipants.into());
                }
            };

            battle.status = BattleStatus::Concluded;
            battle.winner = Some(winner_account.clone());
            battle.winning_pet = Some(winner_pet_id);
            battle.loser = Some(loser_account.clone());
            battle.losing_pet = Some(loser_pet_id);
            battle.concluded_block = Some(frame_system::Pallet::<T>::block_number());
            battle.battle_log_hash = battle_log_hash;

            let reward_amount = T::BattleRewardAmount::get();
            if reward_amount > 0u32.into() {
                // In a real scenario, we'd use a treasury account. For now, we mint new tokens.
                // This will be updated to use a proper treasury.
                 let _ = T::Currency::deposit_creating(&winner_account, reward_amount);
            }

            T::NftHandler::unlock_nft(&winner_account, &winner_pet_id)?;
            T::NftHandler::unlock_nft(&loser_account, &loser_pet_id)?;

            <PetInBattle<T>>::remove(&winner_pet_id);
            <PetInBattle<T>>::remove(&loser_pet_id);

            Self::deposit_event(Event::BattleConcluded {
                battle_id,
                winner_account: winner_account.clone(),
                winner_pet_id,
                loser_account: loser_account.clone(),
                loser_pet_id,
                battle_log_hash,
            });

            Ok(())
        })
    }
}
