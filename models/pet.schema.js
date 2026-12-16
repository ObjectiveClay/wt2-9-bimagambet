// One schema for create and update. The form attributes in views are generated from it.
export const SPECIES = ['dog', 'cat', 'rabbit', 'bird'];
export const SEXES = ['male', 'female'];
export const STATUSES = ['available', 'reserved', 'adopted'];
export const SORT_FIELDS = ['name', 'ageMonths', 'createdAt'];

export const petSchema = {
  name: { label: 'Name', type: 'string', required: true, min: 2, max: 50 },
  species: { label: 'Species', type: 'enum', values: SPECIES, required: true },
  breed: { label: 'Breed', type: 'string', required: true, min: 2, max: 60 },
  ageMonths: { label: 'Age (months)', type: 'integer', required: true, min: 0, max: 360 },
  sex: { label: 'Sex', type: 'enum', values: SEXES, required: true },
  vaccinated: { label: 'Vaccinated', type: 'boolean' },
  status: { label: 'Status', type: 'enum', values: STATUSES, default: 'available' },
  notes: { label: 'Notes', type: 'string', max: 500 },
};

export const listSchema = {
  q: { label: 'Search', type: 'string', max: 100 },
  species: { label: 'Species', type: 'enum', values: SPECIES },
  status: { label: 'Status', type: 'enum', values: STATUSES },
  sort: { label: 'Sort field', type: 'enum', values: SORT_FIELDS, default: 'name' },
  order: { label: 'Sort order', type: 'enum', values: ['asc', 'desc'], default: 'asc' },
};
