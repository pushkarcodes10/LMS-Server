import {body, param, query, validationResult} from "express-validator";

export const validate = (validations) => {
    return async (req, res, next) => {
        await Promise.all(validations.map(validation.run(req)))

        const errors = validationResult(req)
        if(errors.isEmpty()) {
            return next()
        }

        const extractedError = errors.array().map(err => ({
            fiels: err.path,
            message: err.msg
        }))

        throw new Error("Validate Error")
    }
}

export const commonValidations = {
    pagination: [
        query('page')
            .optional()
            .isInt({min: 1})
            .message('Page must be a positive integer'),
        query('limit')
            .optional()
            .isInt({min: 1})
            .message('limit must be between 1 and 100'),
    ],
    email:
    body('email')
        .isEmail
        .normalizeEmail()
        .withMessage('Please Provide a valid email')
};

export const validateSignUp = validate([
    commonValidations.email
])