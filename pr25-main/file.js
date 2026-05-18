const { Sequelize, DataTypes } = require('sequelize');
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: 'game.sqlite',
    logging: false
});

// 1========================
const Player = sequelize.define('Player', {
    nickname: {
        type: DataTypes.STRING,
        allowNull: false
    },
    experience: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    isOnline: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
});

// 2========================
async function createPlayers() {
    const playersData = [
        { nickname: 'Лучник69', experience: 120, isOnline: true },
        { nickname: 'МагЛев', experience: 45, isOnline: false },
        { nickname: 'Танк_2000', experience: 300, isOnline: true }
    ];

    const createdPlayers = [];
    for (const data of playersData) {
        const player = new Player(data);
        await player.save();
        createdPlayers.push(player);
        console.log(`Создан игрок: ${player.nickname}, ID: ${player.id}`);
    }
    return createdPlayers;
}

// 3========================
async function findOnlinePlayers() {
    const onlinePlayers = await Player.findAll({ where: { isOnline: true } });
    if (onlinePlayers.length === 0) {
        console.log('Сервер пуст');
    } else {
        console.log('Игроки онлайн:');
        onlinePlayers.forEach(p => console.log(`- ${p.nickname}`));
    }
}

// 4========================
async function findPlayer(nickname) {
    const player = await Player.findOne({ where: { nickname } });
    if (player === null) {
        console.log(`Игрок с ником ${nickname} не зарегистрирован`);
    } else {
        console.log(`Найден игрок: ${player.nickname}, уровень опыта: ${player.experience}`);
    }
}

// 5========================
async function updatePlayer(nickname) {
    const player = await Player.findOne({ where: { nickname } });
    if (player) {
        player.experience += 50;
        player.isOnline = false;
        await player.save();
        console.log(`Игрок ${player.nickname} обновлён. Новый опыт: ${player.experience}`);
    } else {
        console.log(`Игрок ${nickname} не найден`);
    }
}

// 6========================
async function deletePlayer(nickname) {
    const player = await Player.findOne({ where: { nickname } });
    if (player) {
        console.log(`Прощай, ${player.nickname} (уровень опыта: ${player.experience})`);
        await player.destroy();
        console.log('Персонаж покинул мир');
    } else {
        console.log(`Игрок ${nickname} не найден`);
    }
}

// 7========================
async function showTopPlayers(limit = 2) {
    const topPlayers = await Player.findAll({
        order: [['experience', 'DESC']],
        limit: limit
    });

    console.log(`Топ ${limit} игроков по опыту:`);
    topPlayers.forEach((player, index) => {
        console.log(`${index + 1} место: ${player.nickname} - ${player.experience} опыта`);
    });
}

// 1.2
const Item = sequelize.define('Item', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    durability: {
        type: DataTypes.INTEGER,
        defaultValue: 100
    }
});

Player.hasMany(Item);
Item.belongsTo(Player);

async function createMagicSwordForTank() {
    const tank = await Player.findOne({ where: { nickname: 'Танк_2000' } });

    if (tank) {
        await Item.create({
            name: 'Волшебный меч',
            durability: 100,
            playerId: tank.id
        });
        console.log('Создан предмет "Волшебный меч" для игрока Танк_2000');
    }
}

// 2.2
async function getPlayerWithInventory() {
    const playerWithItems = await Player.findOne({
        where: { nickname: 'Танк_2000' },
        include: Item
    });

    if (playerWithItems) {
        console.log(`Игрок: ${playerWithItems.nickname} (опыт ${playerWithItems.experience})`);
        console.log('Его вещи:');

        if (playerWithItems.Items && playerWithItems.Items.length > 0) {
            playerWithItems.Items.forEach(item => {
                console.log(`- ${item.name} (прочность ${item.durability})`);
            });
        } else {
            console.log('Инвентарь пуст');
        }
    }
}

// 3.2
async function raidSystem() {
    await Player.update(
        { experience: Sequelize.literal('experience - 20') },
        { where: { experience: { [Sequelize.Op.gt]: 100 } } }
    );

    console.log('Рейд завершён. Ослаблены игроки с опытом выше 100');

    const strongPlayers = await Player.findAll({
        where: { experience: { [Sequelize.Op.gt]: 80 } }
    });

    console.log('Игроки с опытом выше 80:');
    strongPlayers.forEach(player => {
        console.log(`${player.nickname}: ${player.experience} опыта`);
    });
}

// 4.2
async function transferItem(fromNickname, toNickname, itemName) {
    const fromPlayer = await Player.findOne({ where: { nickname: fromNickname } });
    const toPlayer = await Player.findOne({ where: { nickname: toNickname } });

    if (fromPlayer && toPlayer) {
        const [updatedCount] = await Item.update(
            { playerId: toPlayer.id },
            {
                where: {
                    name: itemName,
                    playerId: fromPlayer.id
                }
            }
        );

        if (updatedCount > 0) {
            console.log(`${itemName} передан от ${fromNickname} к ${toNickname}`);
        }
    }
}

async function main() {
    try {
        await sequelize.sync({ force: true });
        console.log('Таблица игроков создана\n');

        // Задание 2
        console.log('--- Задание 2: Создание игроков ---');
        await createPlayers();
        console.log();

        // Задание 3
        console.log('--- Задание 3: Игроки онлайн ---');
        await findOnlinePlayers();
        console.log();

        // Задание 4
        console.log('--- Задание 4: Поиск по никнейму ---');
        await findPlayer('Лучник69');
        await findPlayer('НесуществующийНик');
        console.log();

        // Задание 5
        console.log('--- Задание 5: Обновление игрока ---');
        await updatePlayer('Лучник69');
        console.log();

        // Задание 6
        console.log('--- Задание 6: Удаление игрока ---');
        await deletePlayer('МагЛев');
        console.log();

        // Задание 7
        console.log('--- Задание 7: Топ игроков ---');
        await showTopPlayers(2);

        console.log('--- Задание 1.2: Создание связанной модели «Инвентарь» ---');
        await createMagicSwordForTank();

        console.log('--- Задание 2.2: Жадная загрузка ---');
        await getPlayerWithInventory();

        console.log('--- Задание 3.2: Боевая система ---');
        await raidSystem();

        console.log('--- Задание 4.2: Передача предмета ---');
        await transferItem('Танк_2000', 'Лучник69', 'Волшебный меч');

    } catch (error) {
        console.error('Ошибка:', error);
    } finally {
        await sequelize.close();
    }
}

main();