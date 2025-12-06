import app from "./app.js";

const port = process.env.LOCAL_PORT || 5000;

app.listen(port, () => {
    console.log(`✅ Server running on port ${port}`);
});