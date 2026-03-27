const j2s = require('joi-to-swagger')

const {createMovementSchema, entryMovementSchema} = require('../../schemas/movementSchemas')

const {swagger: CreateMovementSchema } = j2s(createMovementSchema);
const {swagger: EntryMovementSchema} =j2s(entryMovementSchema);

module.exports = {
    CreateMovementSchema,
    EntryMovementSchema
}