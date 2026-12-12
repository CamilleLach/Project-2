//creating random games, checking guesses and calculating statistcis

const models = require('../models');
const wordList = require('../wordList');
const { checkWord } = require('../wordleLogic');
const { validateGuess } = require('../validation');

const Game = models.Game;
const Account = models.Account;

//counts the number of random games played (for premium function)
const countDailyGames = async (playerId) => {
    const startOfDay = new Date(); //current time
    startOfDay.setUTCHours(0, 0, 0, 0);

    return Game.countDocuments({ //return number of matching games in that day
        player: playerId,
        createdAt: { $gte: startOfDay },
    });
};

//gets player info and number of games remaining
const getGameStatus = async (req, res) => {
    try {
        const account = await Account.findById(req.session.account._id).exec();

        if (!account) {
            return res.status(404).json({
                error: 'Account not found!',
            });
        }

        const gamesPlayed = await countDailyGames(account._id);

        return res.status(200).json({
            isPremium: account.isPremium,
            gamesPlayed,
            gamesRemaining: account.isPremium
                ? null
                : Math.max(0, 5 - gamesPlayed),
        });
    } catch (err) {
        console.log(err);

        return res.status(500).json({
            error: 'An error occurred!',
        });
    }
};

//starts a new random game. selects a random word and saves it to MongoDB
const startRandomGame = async (req, res) => {
    //selects a random word from the word list
    const randomIndex = Math.floor(Math.random() * wordList.length);
    const word = wordList[randomIndex];

    //creates the data for a new game
    const gameData = {
        player: req.session.account._id,
        word,
        guesses: [],
        completed: false,
        won: false,
    };

    try {
        const account = await Account.findById(req.session.account._id).exec();

        if (!account) {
            return res.status(404).json({
                error: 'Account not found!',
            });
        }

        //limits free accounts to 5 games a day
        if (!account.isPremium) {
            const gamesPlayed = await countDailyGames(account._id);

            if (gamesPlayed >= 5) {
                return res.status(403).json({
                    error: 'Daily game limit reached. Upgrade to Premium to play unlimited random games.',
                });
            }
        }
        //creates and saves new game in MongoDB
        const newGame = new Game(gameData);
        await newGame.save();

        //returns game information without showing the word
        return res.status(201).json({
            message: 'Random game started!',
            game: Game.toAPI(newGame),
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            error: 'An error occurred while starting the game.',
        });
    }
};


//checks guesses for current game and saves to MongoDB
const checkRandomGuess = async (req, res) => {
    const { gameId, guess } = req.body;

    //validate game id and guess
    const { error, wordGuess } = validateGuess(gameId, guess);

    if (error) {
        return res.status(400).json({ error });
    }

    try {
        //find the game
        const game = await Game.findOne({
            _id: gameId,
            player: req.session.account._id,
        }).exec();

        //return 404 if not found
        if (!game) {
            return res.status(404).json({ error: 'Game not found!' });
        }

        //if the game is done then prevent guessing
        if (game.completed || game.guesses.length >= 6) {
            return res.status(400).json({ error: 'This game is already finished!' });
        }

        const answer = game.word;

        //use the reusable function to check guess
        const result = checkWord(wordGuess, answer);
        const correct = wordGuess === answer;

        //add the guess to the array on MongoDB
        game.guesses.push(wordGuess);

        //end the game if the player wins or runs out of guesses
        if (correct || game.guesses.length >= 6) {
            game.completed = true;
            game.won = correct;
        }

        //save the updated game to MongoDB
        await game.save();

        //send the result without revealing the word
        return res.json({
            result,
            correct,
            game: Game.toAPI(game),
            answer: game.completed && !game.won ? game.word : undefined, //if you lose, reveal word
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error checking random guess!' });
    }
};
//gets statistics for the players completed random games
const getStatistics = async (req, res) => {
    try {
        const games = await Game.find({
            player: req.session.account._id,
            completed: true,
        }).lean().exec();

        const played = games.length; 
        let won = 0;
        const guessDistribution = [0, 0, 0, 0, 0, 0];

        //counts wins and guesses needed to win
        games.forEach((game) => {
            if (game.won) {
                won++;
                guessDistribution[game.guesses.length - 1]++;
            }
        });

        const lost = played - won;
        const winRate = played > 0 ? Math.round((won / played) * 100) : 0; //percent win rate

        return res.status(200).json({
            played,
            won,
            lost,
            winRate,
            guessDistribution,
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'An error occurred!' });
    }
};

module.exports = {
    startRandomGame,
    checkRandomGuess,
    getGameStatus,
    getStatistics,
};