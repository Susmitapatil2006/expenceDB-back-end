
const Transaction = require('../models/transaction');

// CREATE TRANSACTION
exports.createTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.create(req.body);

        return res.status(201).json({
            status: true,
            message: 'Transaction created successfully!',
            data: transaction
        });

    } catch (error) {
        console.log('Create Error:', error.message);

        return res.status(400).json({
            status: false,
            message: error.message
        });
    }
};


// GET ALL TRANSACTIONS
exports.getTransactions = async (req, res) => {
    try {
        const { type, category } = req.query;

        const filter = {};

        if (type) filter.type = type;
        if (category) filter.category = category;

        const transactions = await Transaction.find(filter)
            .sort({ date: -1 });

        return res.status(200).json({
            status: true,
            count: transactions.length,
            data: transactions
        });

    } catch (error) {
        console.log('Get Error:', error.message);

        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
};


// UPDATE TRANSACTION
exports.updateTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!transaction) {
            return res.status(404).json({
                status: false,
                message: 'Transaction not found!'
            });
        }

        return res.status(200).json({
            status: true,
            message: 'Transaction updated successfully!',
            data: transaction
        });

    } catch (error) {
        console.log('Update Error:', error.message);

        return res.status(400).json({
            status: false,
            message: error.message
        });
    }
};


// DELETE TRANSACTION
exports.deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findByIdAndDelete(
            req.params.id
        );

        if (!transaction) {
            return res.status(404).json({
                status: false,
                message: 'Transaction not found!'
            });
        }

        return res.status(200).json({
            status: true,
            message: 'Transaction deleted successfully!'
        });

    } catch (error) {
        console.log('Delete Error:', error.message);

        return res.status(400).json({
            status: false,
            message: error.message
        });
    }
};


// GET ANALYTICS
exports.getAnalytics = async (req, res) => {
    try {
        const summaryPipeline = await Transaction.aggregate([
            {
                $group: {
                    _id: '$type',
                    totalAmount: { $sum: '$amount' },
                    avgAmount: { $avg: '$amount' },
                    count: { $sum: 1 }
                }
            }
        ]);

        const categoryPipeline = await Transaction.aggregate([
            {
                $group: {
                    _id: {
                        category: '$category',
                        type: '$type'
                    },
                    total: { $sum: '$amount' },
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    category: '$_id.category',
                    type: '$_id.type',
                    total: { $round: ['$total', 2] },
                    count: 1
                }
            },
            {
                $sort: { total: -1 }
            }
        ]);

        const summary = {
            totalIncome: 0,
            totalExpense: 0,
            netBalance: 0,
            avgIncome: 0,
            avgExpense: 0
        };

        summaryPipeline.forEach((item) => {
            if (item._id === 'income') {
                summary.totalIncome = Number(item.totalAmount.toFixed(2));
                summary.avgIncome = Number(item.avgAmount.toFixed(2));
            }

            if (item._id === 'expense') {
                summary.totalExpense = Number(item.totalAmount.toFixed(2));
                summary.avgExpense = Number(item.avgAmount.toFixed(2));
            }
        });

        summary.netBalance = Number(
            (summary.totalIncome - summary.totalExpense).toFixed(2)
        );

        return res.status(200).json({
            status: true,
            summary,
            categories: categoryPipeline
        });

    } catch (error) {
        console.log('Analytics Error:', error.message);

        return res.status(500).json({
            status: false,
            message: error.message
        });
    }
};
