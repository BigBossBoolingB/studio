//! # Oracle Pallet
//!
//! This pallet manages a set of authorized oracle accounts that are responsible for
//! reporting the outcomes of off-chain events, specifically CritterCraft battles.
//! It ensures that only trusted entities can submit results, which then trigger
//! on-chain actions like reward distribution and state updates in other pallets.
//!
//! This pallet is a core component of the "Bridge to Verifiability" architectural
//! principle, ensuring the integrity of the off-chain AI simulations.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;

use crittercraft_traits::{BattleId, DnaHashType, PetId};
use frame_support::pallet_prelude::*;
use frame_system::pallet_prelude::*;
use sp_std::vec::Vec;

// --- Trait Definitions for Inter-Pallet Communication ---

/// Defines the interface for another pallet (like `pallet-critter-battle`) to be managed by this oracle.
/// This allows the oracle to report battle outcomes back to the battle pallet.
pub trait BattleManager<AccountId, PetId, Balance> {
	fn report_battle_outcome(
		battle_id: BattleId,
		winner_pet_id: PetId,
		battle_log_hash: Option<DnaHashType>,
	) -> DispatchResult;
}

/// Defines the interface for this pallet, to be used by other pallets for creating oracle requests.
pub trait Oracle<AccountId, BattleId> {
	fn create_oracle_request(battle_id: BattleId) -> DispatchResult;
}


#[frame_support::pallet]
pub mod pallet {
	use super::*;
	use crittercraft_traits::{BattleId, PetId};
	use frame_support::traits::Currency;

	// --- Pallet Type Aliases ---
	pub(crate) type BalanceOf<T> =
		<<T as pallet_critter_battle::Config>::Currency as Currency<
			<T as frame_system::Config>::AccountId,
		>>::Balance;

	#[pallet::config]
	pub trait Config: frame_system::Config + pallet_critter_battle::Config {
		type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;
		type BattleManager: BattleManager<Self::AccountId, Self::PetId, BalanceOf<Self>>;
	}

	#[pallet::pallet]
	#[pallet::generate_store(pub(super) trait Store)]
	pub struct Pallet<T>(_);

	// --- Pallet Storage ---
	#[pallet::storage]
	#[pallet::getter(fn oracles)]
	/// Stores the list of authorized oracle accounts.
	pub type Oracles<T: Config> = StorageValue<_, Vec<T::AccountId>, ValueQuery>;

	#[pallet::storage]
	#[pallet::getter(fn battle_requests)]
	/// Stores active battle requests that are awaiting an outcome report from an oracle.
	pub(super) type BattleRequests<T: Config> =
		StorageMap<_, Blake2_128Concat, BattleId, bool, ValueQuery>;

	// --- Pallet Events ---
	#[pallet::event]
	#[pallet::generate_deposit(pub(super) fn deposit_event)]
	pub enum Event<T: Config> {
		/// A new oracle has been added. [oracle_account]
		OracleAdded { oracle_account: T::AccountId },
		/// An oracle has been removed. [oracle_account]
		OracleRemoved { oracle_account: T::AccountId },
		/// A new battle outcome request has been created. [battle_id]
		OracleRequestCreated { battle_id: BattleId },
		/// A battle outcome has been successfully reported by an oracle. [battle_id, winner_pet_id]
		BattleOutcomeReported { battle_id: BattleId, winner_pet_id: T::PetId },
	}

	// --- Pallet Errors ---
	#[pallet::error]
	pub enum Error<T> {
		/// The account is not an authorized oracle.
		NotAnOracle,
		/// The account is already registered as an oracle.
		AlreadyAnOracle,
		/// The oracle to be removed was not found in the list.
		OracleNotFound,
		/// The battle request does not exist or has already been fulfilled.
		BattleRequestNotFound,
	}

	// --- Pallet Extrinsics ---
	#[pallet::call]
	impl<T: Config> Pallet<T> {
		/// Adds a new account to the set of authorized oracles.
		/// Can only be called by the root origin (e.g., via governance).
		#[pallet::call_index(0)]
		#[pallet::weight(Weight::from_parts(10_000, T::DbWeight::get().reads_writes(1,1)))]
		pub fn add_oracle(origin: OriginFor<T>, new_oracle: T::AccountId) -> DispatchResult {
			ensure_root(origin)?;
			<Oracles<T>>::try_mutate(|oracles| -> DispatchResult {
				if oracles.contains(&new_oracle) {
					return Err(Error::<T>::AlreadyAnOracle.into());
				}
				oracles.push(new_oracle.clone());
				Ok(())
			})?;
			Self::deposit_event(Event::OracleAdded { oracle_account: new_oracle });
			Ok(())
		}

		/// Removes an account from the set of authorized oracles.
		/// Can only be called by the root origin.
		#[pallet::call_index(1)]
		#[pallet::weight(Weight::from_parts(10_000, T::DbWeight::get().reads_writes(1,1)))]
		pub fn remove_oracle(origin: OriginFor<T>, oracle_to_remove: T::AccountId) -> DispatchResult {
			ensure_root(origin)?;
			<Oracles<T>>::try_mutate(|oracles| -> DispatchResult {
				if let Some(pos) = oracles.iter().position(|o| o == &oracle_to_remove) {
					oracles.remove(pos);
					return Ok(());
				}
				Err(Error::<T>::OracleNotFound.into())
			})?;
			Self::deposit_event(Event::OracleRemoved { oracle_account: oracle_to_remove });
			Ok(())
		}

		/// Called by an authorized oracle to report the outcome of a battle.
		#[pallet::call_index(2)]
		#[pallet::weight(Weight::from_parts(20_000, T::DbWeight::get().reads_writes(2,2)))]
		pub fn report_battle_outcome(
			origin: OriginFor<T>,
			battle_id: BattleId,
			winner_pet_id: T::PetId,
			battle_log_hash: Option<DnaHashType>,
		) -> DispatchResult {
			let reporter = ensure_signed(origin)?;
			ensure!(<Oracles<T>>::get().contains(&reporter), Error::<T>::NotAnOracle);
			ensure!(
				<BattleRequests<T>>::contains_key(battle_id),
				Error::<T>::BattleRequestNotFound
			);

			// Call the BattleManager to handle the outcome logic.
			T::BattleManager::report_battle_outcome(battle_id, winner_pet_id, battle_log_hash)?;

			// Clean up the request from storage.
			<BattleRequests<T>>::remove(battle_id);

			Self::deposit_event(Event::BattleOutcomeReported { battle_id, winner_pet_id });
			Ok(())
		}
	}
}

// --- Implementation of the `Oracle` trait ---
impl<T: Config> Oracle<T::AccountId, BattleId> for Pallet<T> {
	fn create_oracle_request(battle_id: BattleId) -> DispatchResult {
		BattleRequests::<T>::insert(battle_id, true);
		Self::deposit_event(Event::OracleRequestCreated { battle_id });
		Ok(())
	}
}
