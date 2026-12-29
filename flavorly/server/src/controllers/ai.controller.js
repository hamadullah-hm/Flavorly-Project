import { generateChefReply } from '../services/gemini.service.js';

const MAX_MESSAGE_LENGTH = 1000;

export async function chatWithChef(req, res, next) {
  try {
    const { message, history } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        status: 'error',
        message: 'Please enter a message before sending.',
      });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        status: 'error',
        message: `Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`,
      });
    }

    if (history !== undefined && !Array.isArray(history)) {
      return res.status(400).json({
        status: 'error',
        message: 'Conversation history must be an array.',
      });
    }

    const result = await generateChefReply({
      message: trimmedMessage,
      history,
    });

    return res.status(200).json({
      status: 'ok',
      reply: result.reply,
      model: result.model,
    });
  } catch (err) {
    return next(err);
  }
}
