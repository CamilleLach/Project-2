//helper for validation
const mongoose = require('mongoose');

//makes a word all uppercase and removes extra space
const normalizeWord = (word) => word.trim().toUpperCase();

//checks whether a word is exactly 5 letters (not any other character)
const isValidWord = (word) => {
    return typeof word === 'string'
        && /^[A-Za-z]{5}$/.test(word.trim()); //from geeksforgeeks.org, specific credit in documentation. 
};

//validates the guess and id for both puzzle types
const validateGuess = (id, guess) => {
    if (!mongoose.isValidObjectId(id)) {
        return { error: 'Invalid puzzle or game ID' };
    }

    if (!isValidWord(guess)) {
        return { error: 'Guess must contain exactly five letters' };
    }

    return { wordGuess: normalizeWord(guess) };
};

module.exports = {
    normalizeWord,
    isValidWord,
    validateGuess,
};