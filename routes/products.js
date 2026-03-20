var express = require('express');
var router = express.Router();
let slugify = require('slugify');
let productSchema = require('../schemas/products');
let Inventory = require('../schemas/inventory'); // Thêm dòng này

// GET ALL
router.get('/', async function (req, res, next) {
    try {
        let data = await productSchema.find({}).populate({ path: 'category', select: 'name images' });
        res.send(data);
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// POST CREATE PRODUCT (Tự động tạo Inventory)
router.post('/', async function (req, res, next) {
    try {
        // KIỂM TRA QUAN TRỌNG: Code của bạn dùng req.body.title
        if (!req.body.title) {
            return res.status(400).send({ message: "Vui lòng nhập 'title' cho sản phẩm" });
        }

        let newObj = new productSchema({
            title: req.body.title,
            slug: slugify(req.body.title, {
                replacement: '-', lower: true, locale: 'vi',
            }),
            price: req.body.price,
            description: req.body.description,
            category: req.body.categoryId, // Postman phải gửi key là categoryId
            images: req.body.images
        });

        await newObj.save();

        // TỰ ĐỘNG TẠO INVENTORY KÈM THEO
        await Inventory.create({
            product: newObj._id,
            stock: 0,
            reserved: 0,
            soldCount: 0
        });

        res.status(201).send({
            message: "Tạo sản phẩm và kho hàng thành công!",
            data: newObj
        });
    } catch (error) {
        res.status(400).send({ message: error.message });
    }
});

// ... Giữ nguyên các hàm GET ID, PUT, DELETE bên dưới của bạn ...
module.exports = router;