//! # Validator Reputation Pallet
//!
//! This pallet tracks the reputation of validators in the CritterCraft ecosystem.
//! It monitors on-chain activity, such as block production and voting, to assess
//! validator performance. The pallet implements the `ScoreContributor` trait to
//! contribute to the user's overall score in `pallet-user-profile`.

#![cfg_attr(not(feature = "std"), no_std)]

pub use pallet::*;
use pallet_user_profile::ScoreContributor;

#[frame_support::pallet]
pub mod pallet {
    use frame_support::{
        dispatch::DispatchResult,
        pallet_prelude::*,
    };
    use frame_system::pallet_prelude::*;
    use scale_info::TypeInfo;
    use pallet_user_profile::ScoreContributor;

    #[derive(Clone, Encode, Decode, PartialEq, RuntimeDebug, TypeInfo, MaxEncodedLen, Default)]
    pub struct ValidatorReputation {
        pub blocks_authored: u32,
        pub votes_cast: u32,
    }

    #[pallet::config]
    pub trait Config: frame_system::Config + pallet_authorship::Config {
        type RuntimeEvent: From<Event<Self>> + IsType<<Self as frame_system::Config>::RuntimeEvent>;
    }

    #[pallet::pallet]
    #[pallet::generate_store(pub(super) trait Store)]
    pub struct Pallet<T>(_);

    #[pallet::storage]
    #[pallet::getter(fn validator_reputations)]
    pub(super) type ValidatorReputations<T: Config> = StorageMap<_, Blake2_128Concat, T::AccountId, ValidatorReputation, ValueQuery>;

    #[pallet::event]
    #[pallet::generate_deposit(pub(super) fn deposit_event)]
    pub enum Event<T: Config> {
        ReputationUpdated { validator: T::AccountId, reputation: ValidatorReputation },
    }

    #[pallet::error]
    pub enum Error<T> {
    }

    #[pallet::call]
    impl<T: Config> Pallet<T> {
    }

    #[pallet::hooks]
    impl<T: Config> Hooks<BlockNumberFor<T>> for Pallet<T> {
        fn on_finalize(n: BlockNumberFor<T>) {
            let author = <pallet_authorship::Pallet<T>>::author();
            if let Some(author) = author {
                ValidatorReputations::<T>::mutate(&author, |rep| {
                    rep.blocks_authored = rep.blocks_authored.saturating_add(1);
                });
            }

            // This is a simplified implementation. A real-world implementation would
            // need to get the votes from the consensus engine.
            // for voter in get_votes() {
            //     ValidatorReputations::<T>::mutate(&voter, |rep| {
            //         rep.votes_cast = rep.votes_cast.saturating_add(1);
            //     });
            // }
        }
    }
}

impl<T: Config> ScoreContributor<T::AccountId> for Pallet<T> {
    fn get_score_contribution(user: &T::AccountId) -> u64 {
        let reputation = ValidatorReputations::<T>::get(user);
        (reputation.blocks_authored * 10 + reputation.votes_cast * 5) as u64
    }
}
