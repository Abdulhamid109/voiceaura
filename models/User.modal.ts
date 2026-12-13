import mongoose, { Schema, Model, InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    fName: { type: String },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
  },
  { timestamps: true } // replaces your createdAt/updatedAt and keeps updatedAt current
);

export type IUser = InferSchemaType<typeof UserSchema>;

const user: Model<IUser> =
  (mongoose.models.users as Model<IUser>) || mongoose.model<IUser>("users", UserSchema);

export default user;