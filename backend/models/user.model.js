import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address."]
        },
        password: {
            type: String,
            required: true,
            select: false,
            minlength: [8, "Password must be at least 8 characters."]
        },
    },
    {
        timestamps: true,
    }
)

export default mongoose.model("User", userSchema);