const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            len: {
                args: [3, 50], msg: "O nome de usuário deve ter entre 3 e 50 caracteres."
            },
            notEmpty: { msg: "O nome de usuário é obrigatório." }
        }
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: { msg: "E-mail inválido." },
            notEmpty: { msg: "O e-mail é obrigatório." }
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            len: {
                args: [8, 100], msg: "A senha deve ter pelo menos 8 caracteres."
            },
            notEmpty: { msg: "A senha é obrigatória." }
        }
    },
}, {
    timestamps: true,
    tableName: 'users',
    defaultScope: {
        attributes: { exclude: ['password'] }
    },
    scopes: {
        withPassword: { attributes: { include: ['password'] } }
    },
    hooks: {
        beforeCreate: async (user) => {
            user.password = await bcrypt.hash(user.password, 10);
        },
        beforeUpdate: async (user) => {
            if (user.changed('password')) {
                user.password = await bcrypt.hash(user.password, 10);
            }
        }
    }
});

User.prototype.validatePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
};

User.associate = (models) => {
    User.hasMany(models.Candidates, { foreignKey: 'userId', as: 'candidates' });
}

module.exports = User;