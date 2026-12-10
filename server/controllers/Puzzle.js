
const models = require('../models');
const { Puzzle } = models;
const { checkWord } = require('../wordleLogic');
const { normalizeWord, isValidWord, validateGuess } = require('../validation');
const puzzlePage = (req, res) => res.render('app'); //renders main page
const aboutPage = (req, res) => res.render('about'); //renders about page
//displays the 404 page when a page doesnt exist
const notFoundPage = (req, res) => {
    return res.status(404).render('404');
};


//gets all puzzles from logged in user
const getMyPuzzles = async (req, res) => {
    const query = { owner: req.session.account._id };

    try {
        //using select so the word isn't included, so users can't cheat by inspecting and looking at the data
        const docs = await Puzzle.find(query).select('title isPublic createdAt').lean().exec();

        return res.json({ puzzles: docs });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error retrieving puzzles!' });
    }
};

//check puzzle guesses
const checkGuess = async (req, res) => {
    const { puzzleId, guess } = req.body;

    //validate puzzle id and guess
    const { error, wordGuess } = validateGuess(puzzleId, guess);

    if (error) {
        return res.status(400).json({ error });
    }

    try {
        const puzzle = await Puzzle.findById(puzzleId).exec(); //find puzzle with matching ID

        //if theres no puzzle with that id, return 404 not found
        if (!puzzle) {
            return res.status(404).json({ error: 'Puzzle not found!' });
        }

        //checks whether the puzzle belongs to the user logged in or the puzzle is public
        if (!puzzle.isPublic && puzzle.owner.toString() !== req.session.account._id.toString()) {
            return res.status(403).json({ error: 'You cannot play this puzzle!' });
        }

        const answer = puzzle.word;
        
        const result = checkWord(wordGuess, answer); //use reusable function

        //send response
        return res.json({
            result,
            correct: wordGuess === answer,
        });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Error checking guess!' });
    }
};


//creates a 5 letter word puzzle
const createPuzzle = async (req, res) => {
    //validate word using helper lper function
    if (!isValidWord(req.body.word)) {
        return res.status(400).json({
            error: 'The word must contain exactly five letters.',
        });
    }

    const word = normalizeWord(req.body.word);

    //title validation
    if (typeof req.body.title !== 'string'
        || !req.body.title.trim()
        || req.body.title.trim().length > 50) {
        return res.status(400).json({ error: 'Please enter a title of 1-50 characters!' });
    }
    const puzzleData = {
        title: req.body.title,
        word,
        owner: req.session.account._id,
        isPublic: req.body.isPublic !== false && req.body.isPublic !== 'false',
    };

    //create puzzle
    try {
        const newPuzzle = new Puzzle(puzzleData);
        await newPuzzle.save();

        return res.status(201).json({
            message: 'Puzzle created successfully!',
            puzzle: Puzzle.toAPI(newPuzzle), //call to api function to create a new object without word field
        });
    } catch (err) {
        console.log(err);
        return res.status(500).json({
            error: 'An error occurred while creating the puzzle.',
        });
    }
};

module.exports = {
    puzzlePage,
    aboutPage,
    notFoundPage,
    createPuzzle,
    getMyPuzzles,
    checkGuess,
};