import Task from "../models/task.model.js";

export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({user: req.user._id}).sort({createdAt: -1});
        res.json(tasks);
    } catch (error) {
        res.status(500).json({message: error.message});
    }
}

export const createTask = async (req, res) => {
    try {
        const {title, description, status, dueDate} = req.body;

        if (!title) {
            res.status(400).json({message: "Title is required!"});
        }

        const task = await Task.create({
            user: req.user._id,
            title,
            description,
            status,
            dueDate,
        });

        res.status(201).json({message: task});
    } catch (error) {
        res.status(500).json({message: error.message});
    }
}

export const updateTask = async (req, res) => {
    try {
        console.log("params:", req.params);
        const task = await Task.findById(req.params.id);

        if(!task){
            return res.status(404).json({message: "Task not found"})
        }

        if(task.user.toString() !== req.user._id.toString()){
            return res.status(403).json({message: "Not allowed to edit this task"});
        }

        const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        })

        res.json({updated});
    } catch (error) {
        res.status(500).json({message: error.message})
    }   
}

export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id)

        if(!task){
            return res.status(404).json({message: "Task not found"});
        }

        if(task.user.toString() !== req.user._id.toString()){
            res.status(403).json({message: "Not allowed to delete this task!"});
        }

        await task.deleteOne()
        
        res.json({message: "Task deleted!", id: req.params.id});
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}