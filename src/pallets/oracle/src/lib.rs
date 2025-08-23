
//! # Oracle Pallet
//!
//! This pallet provides a decentralized oracle for the CritterCraft ecosystem.
//! It is responsible for managing a network of oracle nodes, which are responsible
//! for running off-chain simulations and reporting the results to the blockchain.
//! The pallet uses a consensus mechanism to validate the results and ensure their
//! integrity.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;
use crittercraft_traits::{DnaHashType, PetId};
use frame_support::pallet_prelude::*;
use frame_system::pallet_prelude::*;
use sp_std::vec::Vec;
use pallet_validator_reputation::ValidatorReputationManager;

// --- Trait Definitions for Inter-Pallet Communication ---
/// Defines the interface for another pallet (like `pallet-critter-battle`) to be managed by this oracle.
/// This allows the oracle to report battle outcomes back to the battle pallet.
pub trait BattleManager<AccountId, PetId, Balance> {
	fn report_battle_outcome(
		battle_id: pallet_critter_battle::BattleId,
		winner_pet_id: PetId,
		battle_log_hash: Option<DnaHashType>,
	) -> DispatchResult;
}
/// Defines the interface for this pallet, to be used by other pallets for creating oracle requests.
pub trait Oracle<AccountId> {
	fn create_oracle_request(battle_id: pallet_critter_battle::BattleId) -> DispatchResult;
}

#[frame_support::pallet]
pub mod pallet {
	use super::*;
	use crittercraft_traits::PetId;
	use frame_support::traits::Currency;
	use pallet_critter_battle::BattleId;
	use codec::Decode;

	// --- Pallet Type Aliases ---
	pub(crate) type BalanceOf<T> =
		<<T as pallet_critter_battle::Config>::Currency as Currency<
			<T as frame_system::Config>::AccountId,
		>>::Balance;

	#[derive(Clone, Encode, Decode, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen, Default)]
	pub enum OracleRequestStatus {
		#[default]
		Pending,
		Fulfilled,
		Failed,
	}

	#[derive(Clone, Encode, Decode, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen)]
	#[scale_info(skip_type_params(T))]
	pub struct OracleRequest<T: Config> {
		pub battle_id: BattleId,
		pub status: OracleRequestStatus,
		pub submissions: BoundedVec<(T::AccountId, Vec<u8>), T::MaxSubmissions>,
	}

	#[pallet::config]
	pub trait Config: frame_system::Config + pallet_critter_battle::Config {
		type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;
		type BattleManager: BattleManager<Self::AccountId, Self::PetId, BalanceOf<Self>>;
		type ReputationManager: ValidatorReputationManager<Self::AccountId>;

		#[pallet::constant]
		type MaxSubmissions: Get<u32>;
		#[pallet::constant]
		type MinSubmissionsForConsensus: Get<u32>;
		#[pallet::constant]
		type MinOracleReputation: Get<u32>;
	}

	#[pallet::pallet]
	#[pallet::generate_store(pub(super) trait Store)]
	pub struct Pallet<T>(_);

	#[pallet::storage]
	#[pallet::getter(fn oracle_requests)]
	pub(super) type OracleRequests<T: Config> =
		StorageMap<_, Blake2_128Concat, BattleId, OracleRequest<T>>;

	#[pallet::event]
	#[pallet::generate_deposit(pub(super) fn deposit_event)]
	pub enum Event<T: Config> {
		OracleRequestCreated { battle_id: BattleId },
		OracleRequestFulfilled { battle_id: BattleId, winner_pet_id: T::PetId },
		ConsensusFailed { battle_id: BattleId },
	}

	#[pallet::error]
	pub enum Error<T> {
		NotOracleNode,
		OracleRequestNotFound,
		OracleRequestAlreadyFulfilled,
		TooManySubmissions,
		InvalidWinner,
		InsufficientReputation,
		AlreadySubmitted,
	}

	#[pallet::call]
	impl<T: Config> Pallet<T> {
		#[pallet::call_index(0)]
		#[pallet::weight(Weight::from_parts(10_000, T::DbWeight::get().reads_writes(2, 1)))]
		pub fn submit_oracle_result(
			origin: OriginFor<T>,
			battle_id: BattleId,
			result: Vec<u8>,
		) -> DispatchResult {
			let sender = ensure_signed(origin)?;
			
			let reputation = T::ReputationManager::get_reputation_score(&sender);
			ensure!(reputation >= T::MinOracleReputation::get(), Error::<T>::InsufficientReputation);

			OracleRequests::<T>::try_mutate(battle_id, |request_opt| -> DispatchResult {
				let request = request_opt.as_mut().ok_or(Error::<T>::OracleRequestNotFound)?;
				ensure!(
					request.status == OracleRequestStatus::Pending,
					Error::<T>::OracleRequestAlreadyFulfilled
				);

				// Ensure a validator does not submit more than once
				ensure!(!request.submissions.iter().any(|s| s.0 == sender), Error::<T>::AlreadySubmitted);

				request
					.submissions
					.try_push((sender.clone(), result.clone()))
					.map_err(|_| Error::<T>::TooManySubmissions)?;

				// Check for consensus
				let min_submissions = T::MinSubmissionsForConsensus::get() as usize;
				if request.submissions.len() >= min_submissions {
					// This is a simple consensus check. A more robust implementation would
					// use a more sophisticated algorithm.
					let mut counts = sp_std::collections::btree_map::BTreeMap::new();
					for (_validator, submission) in &request.submissions {
						*counts.entry(submission).or_insert(0) += 1;
					}

					if let Some((winning_submission, &count)) = counts.iter().find(|(_, &c)| c >= min_submissions as i32) {
						let winner_pet_id = T::PetId::decode(&mut &winning_submission[..]).map_err(|_| Error::<T>::InvalidWinner)?;
						
						// Reward validators who submitted the correct result
						for (validator, submission) in &request.submissions {
							if submission == *winning_submission {
								T::ReputationManager::reward_validator(validator);
							} else {
								T::ReputationManager::penalize_validator(validator);
							}
						}
						
						request.status = OracleRequestStatus::Fulfilled;
						Self::deposit_event(Event::OracleRequestFulfilled { battle_id, winner_pet_id });
						
						T::BattleManager::report_battle_outcome(battle_id, winner_pet_id, None)?;
					} else if request.submissions.len() == T::MaxSubmissions::get() as usize {
						// If max submissions is reached and no consensus, fail the request
						request.status = OracleRequestStatus::Failed;
						Self::deposit_event(Event::ConsensusFailed { battle_id });
					}
				}

				Ok(())
			})?;

			Ok(())
		}
	}
}

impl<T: Config> Oracle<T::AccountId> for Pallet<T> {
	fn create_oracle_request(battle_id: BattleId) -> DispatchResult {
		let request = OracleRequest {
			battle_id,
			status: OracleRequestStatus::Pending,
			submissions: Default::default(),
		};

		OracleRequests::<T>::insert(battle_id, request);
		Self::deposit_event(Event::OracleRequestCreated { battle_id });

		Ok(())
	}
}
