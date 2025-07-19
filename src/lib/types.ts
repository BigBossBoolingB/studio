export interface Pet {
  name: string;
  image: string;
  traits: string[];
  history: PetHistoryEvent[];
  status: PetStatus;
}

export interface PetHistoryEvent {
  action: string;
  timestamp: string;
  details: string;
}

export interface PetStatus {
  hunger: number;
  energy: number;
  mood: 'Happy' | 'Neutral' | 'Sad';
}
