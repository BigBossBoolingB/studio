
//! # Validator Reputation Pallet
//!
//! This pallet tracks the reputation of validators in the CritterCraft ecosystem.
//! It monitors on-chain activity, such as block production, to assess
//! validator performance and assign a reputation score.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;
use frame_support::pallet_prelude::*;
use frame_system::pallet_prelude::*;

// --- Trait Definitions for Inter-Pallet Communication ---
/// Defines the interface for other pallets to query validator reputation.
pub trait ValidatorReputationManager<AccountId> {
    fn get_reputation_score(validator: &AccountId) -> u32;
    fn update_reputation_on_block_author(validator: &AccountId);
    fn reward_validator(validator: &AccountId);
    fn penalize_validator(validator: &AccountId);
}

#[frame_support::pallet]
pub mod pallet {
    use super::*;

    #[pallet::config]
    pub trait Config: frame_system::Config + pallet_authorship::Config {
        type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;

        #[pallet::constant]
        type BlockAuthorReward: Get<u32>;
        #[pallet::constant]
        type OracleHonestyReward: Get<u32>;
        #[pallet::constant]
        type OracleHonestyPenalty: Get<u32>;
    }

    #[pallet::pallet]
    #[pallet::generate_store(pub(super) trait Store)]
    pub struct Pallet<T>(_);

    #[pallet::storage]
    #[pallet::getter(fn validator_reputations)]
    pub(super) type ValidatorReputations<T: Config> = StorageMap<_, Blake2_128Concat, T::AccountId, u32, ValueQuery>;

    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        ReputationUpdated { validator: T::AccountId, new_reputation: u32, reason: Vec<u8> },
    }

    #[pallet::error]
    pub enum Error<T> {
    }

    #[pallet::hooks]
    impl<T: Config> Hooks<BlockNumberFor<T>> for Pallet<T> {
        fn on_finalize(_n: BlockNumberFor<T>) {
            if let Some(author) = <pallet_authorship::Pallet<T>>::author() {
                Self::update_reputation_on_block_author(&author);
            }
        }
    }
}

impl<T: Config> ValidatorReputationManager<T::AccountId> for Pallet<T> {
    fn get_reputation_score(validator: &T::AccountId) -> u32 {
        ValidatorReputations::<T>::get(validator)
    }

    fn update_reputation_on_block_author(validator: &T::AccountId) {
        let reward = T::BlockAuthorReward::get();
        let new_rep = ValidatorReputations::<T>::mutate(validator, |rep| {
            *rep = rep.saturating_add(reward);
            *rep
        });
        Self::deposit_event(Event::ReputationUpdated { validator: validator.clone(), new_reputation: new_rep, reason: "Block authored".as_bytes().to_vec() });
    }

    fn reward_validator(validator: &T::AccountId) {
        let reward = T::OracleHonestyReward::get();
        let new_rep = ValidatorReputations::<T>::mutate(validator, |rep| {
            *rep = rep.saturating_add(reward);
            *rep
        });
         Self::deposit_event(Event::ReputationUpdated { validator: validator.clone(), new_reputation: new_rep, reason: "Oracle consensus honesty".as_bytes().to_vec() });
    }

    fn penalize_validator(validator: &T::AccountId) {
        let penalty = T::OracleHonestyPenalty::get();
        let new_rep = ValidatorReputations::<T>::mutate(validator, |rep| {
            *rep = rep.saturating_sub(penalty);
            *rep
        });
        Self::deposit_event(Event::ReputationUpdated { validator: validator.clone(), new_reputation: new_rep, reason: "Oracle consensus dishonesty".as_bytes().to_vec() });
    }
}
