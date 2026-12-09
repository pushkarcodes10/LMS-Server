import mongoose from mongoose;

export const coursePurchaseSchema = new mongoose.Schema({
    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
        required: [true, "Course refrenceis required"]
    },
    user: {
        type: Number,
        required: [true, "Course refrenceis required"],
        min: [0, "Amount must be non-negative"]
    },
    currency: {
        type: String,
        required: [true, "Currency is required"],
        uppercase: true,
        default: "USD"
    },
    status: {
        type: String,
        enum: {
            values: ["pending", "completed", "failed", "refunded"],
            message: "Please select a valid status"
        },
        default: "Pending"
    },
    paymentId: {
        type: String,
        required: [true, "Payment ID is required"]
    },
    refundId: {
        type: String
    },
    refundAmount: {
        type: Number,
        min: [0, "Refund must not be non-negative"]
    },
    refundReason: {
        type: String
    },
    metaData: {
        type: Map,
        of: String
    },
},
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

coursePurchaseSchema.index({user: 1, course: 1})
coursePurchaseSchema.index({status: 1})
coursePurchaseSchema.index({createdAt: -1})

coursePurchaseSchema.virtual('isRefundable').get(function() {
    if(this.status !== 'completed') return false;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    return this.createdAt > thirtyDaysAgo
})

coursePurchaseSchema.methods.processRefund - async function(reason, amount) {
    this.status = "refunded";
    this.reason = reason;
    this.refundAmount = amount || this.amount
    return this.save();
}

export const CoursePurchase = mongoose.model("CoursePurchase", coursePurchaseSchema)