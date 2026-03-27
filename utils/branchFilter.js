
'use strict';

const { error } = require('winston');
const {models} = require('../db');
const Branch = models.branches

const getBranchFilter = (user, queryBranchId) => {
    if (user.role === 'Administrador') {
        if (queryBranchId) return Array.isArray(queryBranchId) ? queryBranchId : queryBranchId;
        return undefined; 
    }

    if (user.role === 'Encargado de bodega central' || user.role === 'Encargado de logistica') {
        if (queryBranchId) return Array.isArray(queryBranchId) ? queryBranchId : queryBranchId;
        return undefined; 
    }

    return user.branch_id;
};

async function getBranchForCreate(user, branchIdFromBody) {
    const allowedAnyBranch = ['Administrador', 'Encargado de bodega central', 'Encargado de logistica'];
    try
    {
        if (branchIdFromBody === undefined || branchIdFromBody === null) {
            return user.branch_id;
        }
        if (!allowedAnyBranch.includes(user.role)) {
            return user.branch_id;
        }
        const branchExist = await Branch.findByPk(branchIdFromBody);
        if (!branchExist) {
            throw new Error("La sede no existe");
        }

        return branchIdFromBody;
    }
    catch(error)
    {
        throw error
    }
};

module.exports = { getBranchForCreate, getBranchFilter };
