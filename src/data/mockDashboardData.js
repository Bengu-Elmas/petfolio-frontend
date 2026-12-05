export const mockUser = {
  id: 1,
  name: "Bengü",
  role: "owner",
};

export const mockPets = [
  {
    id: 1,
    name: "Luna",
    species: "Cat",
    breed: "British Shorthair",
    age: 3,
    avatar: null,
  },
  {
    id: 2,
    name: "Max",
    species: "Dog",
    breed: "Golden Retriever",
    age: 5,
    avatar: null,
  },
];

export const mockHealthEvents = [
  {
    id: 1,
    petId: 1,
    title: "Rabies vaccination",
    type: "vaccination",
    date: "2026-12-08",
  },
  {
    id: 2,
    petId: 1,
    title: "Deworming medication",
    type: "medication",
    date: "2026-12-12",
  },
  {
    id: 3,
    petId: 1,
    title: "Routine checkup",
    type: "visit",
    date: "2026-12-16",
  },
  {
    id: 4,
    petId: 2,
    title: "Monthly medication",
    type: "medication",
    date: "2026-12-09",
  },
  {
    id: 5,
    petId: 2,
    title: "Annual vaccination",
    type: "vaccination",
    date: "2026-12-15",
  },
  {
    id: 6,
    petId: 2,
    title: "Routine checkup",
    type: "visit",
    date: "2026-12-22",
  },
];
