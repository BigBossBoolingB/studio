//! # Validator Reputation Pallet
//!
//! This pallet provides a system for tracking the reputation of validators in the network.
//! It hooks into block authorship to reward validators for producing blocks, and provides
//! a mechanism for other pallets to query the reputation of a validator.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;

pub trait ValidatorReputation<AccountId> {
    fn get_reputation_score(validator: &AccountId) -> u32;
}

#[frame_support::pallet]
pub mod pallet {
    use super::*;
    use frame_support::{
        pallet_prelude::*,
        traits::{OnInitialize, FindAuthor},
    };
    use frame_system::pallet_prelude::*;

    #[derive(Clone, Encode, Decode, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen, Default)]
    pub struct Reputation {
        pub blocks_authored: u32,
        pub reputation_score: u32,
    }

    #[pallet::config]
    pub trait Config: frame_system::Config {
        type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;
        type FindAuthor: FindAuthor<Self::AccountId>;
    }

    #[pallet::pallet]
    #[pallet::generate_store(pub(super) trait Store)]
    pub struct Pallet<T>(_);

    #[pallet::storage]
    #[pallet::getter(fn reputations)]
    pub(super) type Reputations<T: Config> = StorageMap<_, Blake2_128Concat, T::AccountId, Reputation, ValueQuery>;

    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        ReputationUpdated { validator: T::AccountId, new_score: u32 },
    }

    #[pallet::hooks]
    impl<T: Config> Hooks<BlockNumberFor<T>> for Pallet<T> {
        fn on_initialize(_n: BlockNumberFor<T>) -> Weight {
            if let Some(author) = T::FindAuthor::find_author() {
                Reputations::<T>::mutate(&author, |rep| {
                    rep.blocks_authored += 1;
                    rep.reputation_score = rep.blocks_authored; // Simple scoring for now
                    Self::deposit_event(Event::ReputationUpdated { validator: author.clone(), new_score: rep.reputation_score });
                });
                Weight::from_parts(10_000, 0)
            } else {
                Weight::zero()
            }
        }
    }

    impl<T: Config> ValidatorReputation<T::AccountId> for Pallet<T> {
        fn get_reputation_score(validator: &T::AccountId) -> u32 {
            Reputations::<T>::get(validator).reputation_score
        }
    }
}
