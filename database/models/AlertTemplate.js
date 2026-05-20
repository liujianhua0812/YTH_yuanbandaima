const Sequelize = require('sequelize')
/**
 * 告警模板的定义
 */
module.exports = function (sequelize, DataTypes) {
    return sequelize.define('alert_template', {
        id: {
            type: DataTypes.STRING(255),
            allowNull: false,
            primaryKey: true,
            defaultValue: Sequelize.UUIDV4
        },
        name: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        level: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        color: {
            type: DataTypes.STRING(50),
            allowNull: false
        },
        modelId: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        subject: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        template: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        chains: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        timestamps: true
    });
};
