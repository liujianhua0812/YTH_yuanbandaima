const Sequelize = require('sequelize')
const encrypt = require('../../libs/encrypt')
/**
 * 用户表的定义
 */
module.exports = function (sequelize, DataTypes) {
    let User = sequelize.define('user', {
        uid: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
            defaultValue: Sequelize.UUIDV4
        },
        prUserTypeId: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        phone: {
            type: DataTypes.STRING(255),
            allowNull: true
        }
    }, {
        timestamps: true
    })

    User.validatePassword = encrypt.validatePassword
    User.validateConfirmPassword = encrypt.validateConfirmPassword
    return User
};