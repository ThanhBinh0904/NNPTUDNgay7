const Inventory = require('../schemas/inventory');

// 1. Get All
exports.getAll = async (req, res) => {
    try {
        const data = await Inventory.find().populate('product');
        res.status(200).json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Add Stock
exports.addStock = async (req, res) => {
    const { product, quantity } = req.body;
    try {
        const data = await Inventory.findOneAndUpdate(
            { product },
            { $inc: { stock: quantity } },
            { new: true, upsert: true }
        );
        res.status(200).json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// 3. Reservation (Giảm kho, tăng dự giữ)
exports.reservation = async (req, res) => {
    const { product, quantity } = req.body;
    try {
        const data = await Inventory.findOneAndUpdate(
            { product, stock: { $gte: quantity } },
            { $inc: { stock: -quantity, reserved: quantity } },
            { new: true }
        );
        if (!data) return res.status(400).json({ message: "Kho không đủ hàng" });
        res.status(200).json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// 4. Sold (Giảm dự giữ, tăng đã bán)
exports.sold = async (req, res) => {
    const { product, quantity } = req.body;
    try {
        const data = await Inventory.findOneAndUpdate(
            { product, reserved: { $gte: quantity } },
            { $inc: { reserved: -quantity, soldCount: quantity } },
            { new: true }
        );
        if (!data) return res.status(400).json({ message: "Hàng đặt trước không đủ" });
        res.status(200).json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
    // Remove Stock: Giảm trực tiếp số lượng trong kho
exports.removeStock = async (req, res) => {
    const { product, quantity } = req.body;
    try {
        const data = await Inventory.findOneAndUpdate(
            { product, stock: { $gte: quantity } }, // Chỉ giảm nếu đủ hàng
            { $inc: { stock: -quantity } },
            { new: true }
        );
        if (!data) return res.status(400).json({ message: "Kho không đủ hàng để giảm" });
        res.status(200).json(data);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};
};