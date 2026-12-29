import mongoose, { Schema, Model, InferSchemaType } from "mongoose";

const UserSchema = new Schema(
  {
    fName: { type: String },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },

    freeDemo: {
      timeSpend: { type: Number, default: 0 },
      TotalTime: { type: Number, default: 150 },
      expired: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

export type IUser = InferSchemaType<typeof UserSchema>;

const user: Model<IUser> =
  (mongoose.models.users as Model<IUser>) ||
  mongoose.model<IUser>("users", UserSchema);

export default user;