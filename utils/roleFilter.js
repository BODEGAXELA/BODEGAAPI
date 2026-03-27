const { Op} = require('sequelize');
function filterByRole(user,resource){
    const where = {};

    switch(resource){
        case 'roles': 
        if(user.role_id === 1)
        {
            return where;
        }
        else if(user.role_id === 2 || user.role_id === 3){
            where.role_id ={[Op.in]:[2,3,4,5]};
        }
        else if(user.role_id === 4){
            where.role_id = 5;
        }
        break;
        case 'users':
        if(user.role_id === 1){
            return where; 
        }
        else if(user.role_id === 2 || user.role_id === 3){
            where.role_id = {[Op.in]:[2,3,4,5]}
        }
        else if(user.role_id === 4){
            where.role_id = 5;
        }
        break;
        case 'branch_type':
        if(user.role_id === 1 || user.role_id === 2 || user.role_id === 3){
            return where;
        }
        else if(user.role_id === 4){
            where.branch_type_id = {[Op.in]:[3,4,5,6,7,8,9,10]}
        }
        break;
    }
    return where;
};

module.exports = { filterByRole };