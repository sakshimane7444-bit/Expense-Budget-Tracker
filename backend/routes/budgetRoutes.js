const express = require("express");
const router = express.Router();
const Budget = require("../models/budget");

// Get monthly budget
router.get("/:month", async (req, res) => {
    try {
        const budget = await Budget.findOne({
            month: req.params.month
        });

        res.json(budget || { month: req.params.month, amount: 0 });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add or update monthly budget
router.put("/:month", async (req, res) => {
    try {
        const amount = Number(req.body.amount);

        if (!Number.isFinite(amount) || amount < 0) {
            return res.status(400).json({
                message: "Enter a valid budget amount."
            });
        }

        const budget = await Budget.findOneAndUpdate(
            { month: req.params.month },
            { amount },
            { new: true, upsert: true, runValidators: true }
        );

       } catch (error) {
  console.error("BUDGET PUT ERROR:", error);
  res.status(500).json({ message: error.message });
}
});

module.exports = router;