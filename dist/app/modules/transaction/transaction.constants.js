"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.roomRelationalFieldsMapper = exports.roomRelationalFields = exports.roomSearchableFields = exports.TransactionFilterAbleFields = exports.AcademicSemesterSearchAbleFields = void 0;
exports.AcademicSemesterSearchAbleFields = [
    'searchTerm',
    'amount',
    'bonusFrom',
];
exports.TransactionFilterAbleFields = [
    'searchTerm',
    'amount',
    'bonusFrom',
];
exports.roomSearchableFields = ['roomNumber', 'floor'];
exports.roomRelationalFields = ['buildingId'];
exports.roomRelationalFieldsMapper = {
    buildingId: 'building',
};
