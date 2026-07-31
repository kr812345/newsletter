import mongoose from 'mongoose';

const ContentDumpSchema = new mongoose.Schema({
  url: {
    type: String,
    required: false,
  },
  originalText: {
    type: String,
    required: false,
  },
  summary: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  usedInIssue: {
    type: Boolean,
    default: false,
  }
});

export default mongoose.models.ContentDump || mongoose.model('ContentDump', ContentDumpSchema);
