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
        .withMessage('Please Provide a valid email'),

    password: 
            body('password')
                .isLength({ min: 8 })
                .withMessage('Password must be at least 8 characters long')
                .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])/)
                .withMessage('Password must contain at least one number, one uppercase letter, one lowercase letter, and one special character'),
    
        name:
            body('name')
                .trim()
                .isLength({ min: 2, max: 50 })
                .withMessage('Name must be between 2 and 50 characters')
                .matches(/^[a-zA-Z\s]*$/)
                .withMessage('Name can only contain letters and spaces'),
    
        price:
            body('price')
                .isFloat({ min: 0 })
                .withMessage('Price must be a positive number'),
    
        url:
            body('url')
                .isURL()
                .withMessage('Please provide a valid URL')
};

export const validateSignUp = validate([
    commonValidations.email,
    commonValidations.name,
    commonValidations.password,
]);

export const validateSignin = validate([
    body('currentPassword')
        .notEmpty()
        .withMessage('Password is required')
]);

export const validatePasswordChange = validate([
    body('currentPassword')
        .notEmpty()
        .withMessage('Current password is required'),
    body('newPassword')
        .notEmpty()
        .withMessage('New password is required')
        .custom((value, { req }) => {
            if (value === req.body.currentPassword) {
                throw new Error('New password must be different from current password');
            }
            return true;
        })
        .matches(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*])/)
        .withMessage('Password must contain at least one number, one uppercase letter, one lowercase letter, and one special character')
]);