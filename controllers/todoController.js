const Todo = require("../models/Todo");

exports.getTodos = async (req, res) => {
  try {
    const todos = await Todo.find().sort({ updatedAt: -1 });
    console.log("📋 All todos fetched (sorted by latest updated)");
    res.json(todos);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTodo = async (req, res) => {
  try {
    const todo = await Todo.create(req.body);
    console.log("🆕 Todo Created:", todo.title);
    req.io.emit("todoNotification", {
      action: "created",
      message: `🆕 Todo Created: ${todo.title}`,
      todo,
    });
    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateTodo = async (req, res) => {
  try {
    const todo = await Todo.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    console.log("✏️ Todo Updated:", todo?.title);
    req.io.emit("todoNotification", {
      action: "updated",
      message: `✏️ Todo Updated: ${todo?.title}`,
      todo,
    });
    res.json(todo);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTodo = async (req, res) => {
  try {
    await Todo.findByIdAndDelete(req.params.id);
    console.log("🗑️ Todo Deleted:", req.params.id);
    req.io.emit("todoNotification", {
      action: "deleted",
      message: `🗑️ Todo Deleted: ID ${req.params.id}`,
      id: req.params.id,
    });
    res.json({ message: "Deleted", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
