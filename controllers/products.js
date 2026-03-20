const Product = require('../schemas/products'); // Đảm bảo tên file trong schemas là products.js
const Inventory = require('../schemas/inventory');
const slugify = require('slugify');

// 1. Lấy tất cả sản phẩm
exports.getAllProducts = async (req, res) => {
    try {
        const products = await Product.find().populate('category');
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// 2. Tạo sản phẩm mới (Tự động tạo kèm Inventory)
exports.createProduct = async (req, res) => {
    try {
        const { name, price, category } = req.body;

        // Kiểm tra dữ liệu đầu vào
        if (!name) {
            return res.status(400).json({ message: "slugify: string argument expected (Thiếu tên sản phẩm)" });
        }

        // Tạo slug từ tên sản phẩm
        const slug = slugify(name, { lower: true, strict: true });

        // Lưu sản phẩm vào DB
        const newProduct = new Product({
            name,
            slug,
            price,
            category
        });
        const savedProduct = await newProduct.save();

        // --- QUAN TRỌNG: Tự động tạo 1 bản ghi Inventory cho sản phẩm này ---
        await Inventory.create({
            product: savedProduct._id,
            stock: 0,
            reserved: 0,
            soldCount: 0
        });

        res.status(201).json({
            message: "Tạo sản phẩm và kho hàng thành công!",
            product: savedProduct
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};