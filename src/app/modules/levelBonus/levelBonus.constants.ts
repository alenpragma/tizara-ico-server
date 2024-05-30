export const AcademicSemesterSearchAbleFields = [
  'searchTerm',
  'amount',
  'bonusFrom',
];

export const TransactionFilterAbleFields: string[] = [
  'searchTerm',
  'amount',
  'bonusFrom',
];

export const roomSearchableFields: string[] = ['roomNumber', 'floor'];

export const roomRelationalFields: string[] = ['buildingId'];
export const roomRelationalFieldsMapper: { [key: string]: string } = {
  buildingId: 'building',
};
