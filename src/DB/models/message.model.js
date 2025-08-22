import { Schema, Types, model } from "mongoose";
export const imageSchema = new Schema({
  secure_url: { type: String, required: true },
  public_id: { type: String, required: true }
});


const messageSchema = new Schema(
  {
    body: {
      type: String,
      validate: {
        validator: function (value) {
          return value || (this.images && this.images.length > 0);
        },
        message: "Message must have either text or images."
      }
    },
    images: [imageSchema],
    from: {
      type: Types.ObjectId,
      ref: 'users',
      required: true
    },
    to: {
      type: Types.ObjectId,
      ref: 'users',
      required: true
    }
  },
  {
    timestamps: true
  }
);

export const Message = model("Message", messageSchema);
