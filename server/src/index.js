const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const { connectDB } = require("./config/db");
const { createApp } = require("./app");

async function start() {
    await connectDB(process.env.MONGO_URI);

    const app = createApp();
    const port = process.env.PORT || 5003;

    app.listen(port, () => {
        console.log(`API: http://localhost:${port}`);
    });
}

start().catch((err) => {
    console.error("Failed to start:", err);
    process.exit(1);
});
