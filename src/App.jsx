import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import { motion } from 'framer-motion';

function Card({ className = '', children, ...props }) {
    return (
        <div
            className={`bg-gray-800 text-white rounded-lg shadow border border-gray-700 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}

function CardContent({ className = '', children, ...props }) {
    return (
        <div className={`p-4 ${className}`} {...props}>
            {children}
        </div>
    );
}

const Input = React.forwardRef(({ className = '', ...props }, ref) => (
    <input
        ref={ref}
        className={`px-3 py-2 bg-gray-900 text-white border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${className}`}
        {...props}
    />
));

const Button = ({ className = '', children, ...props }) => (
    <button
        className={`bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-md shadow transition-all ${className}`}
        {...props}
    >
        {children}
    </button>
);

const saveTasksToLocalStorage = (tasks) => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

const loadTasksFromLocalStorage = () => {
    const data = localStorage.getItem('tasks');
    return data ? JSON.parse(data) : [];
};

function TaskApp() {
    const [task, setTask] = useState('');
    const [deadline, setDeadline] = useState('');
    const [hours, setHours] = useState(0);
    const [minutes, setMinutes] = useState(0);
    const [tasks, setTasks] = useState([]);
    const [showConfirm, setShowConfirm] = useState(false);
    const [taskToDelete, setTaskToDelete] = useState(null);

    useEffect(() => {
        const stored = loadTasksFromLocalStorage();
        const parsed = stored.map((t) => ({
            ...t,
            deadline: parseISO(t.deadline),
        }));
        setTasks(parsed);
    }, []);

    const sortTasks = (list) =>
        [...list]
            .filter((t) => !t.done)
            .sort((a, b) => {
                const slackA =
                    (a.deadline.getTime() - Date.now()) / 1000 - a.burstTime;
                const slackB =
                    (b.deadline.getTime() - Date.now()) / 1000 - b.burstTime;
                return slackA - slackB;
            });

    const addTask = () => {
        if (!task || !deadline || (hours === 0 && minutes === 0)) return;
        const totalSeconds = hours * 3600 + minutes * 60;

        const newTask = {
            id: Date.now(),
            name: task,
            deadline: parseISO(deadline),
            burstTime: totalSeconds,
            done: false,
        };

        const updatedTasks = [...tasks, newTask];
        setTasks(updatedTasks);
        saveTasksToLocalStorage(updatedTasks);
        setTask('');
        setDeadline('');
        setHours(0);
        setMinutes(0);
    };

    const markDone = (id) => {
        const updated = tasks.map((t) =>
            t.id === id ? { ...t, done: !t.done } : t
        );
        setTasks(updated);
        saveTasksToLocalStorage(updated);
    };

    const promptDeleteTask = (task) => {
        setTaskToDelete(task);
        setShowConfirm(true);
    };

    const confirmDelete = () => {
        const updated = tasks.filter((t) => t.id !== taskToDelete.id);
        setTasks(updated);
        saveTasksToLocalStorage(updated);
        setShowConfirm(false);
        setTaskToDelete(null);
    };

    const cancelDelete = () => {
        setShowConfirm(false);
        setTaskToDelete(null);
    };

    const pendingTasks = sortTasks(tasks);
    const doneTasks = tasks.filter((t) => t.done);

    return (
        <div className='min-h-screen bg-gray-900 text-white p-6 flex flex-col items-center'>
            <h1 className='text-4xl font-bold mb-8'>
                Efficient Task Scheduler
            </h1>

            <div className='grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full max-w-5xl mb-8'>
                <Input
                    placeholder='Enter your task'
                    value={task}
                    onChange={(e) => setTask(e.target.value)}
                />
                <Input
                    type='datetime-local'
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                />

                <div className='flex flex-col'>
                    <label className='text-sm text-gray-300 mb-1'>Hours</label>
                    <select
                        value={hours}
                        onChange={(e) => setHours(Number(e.target.value))}
                        className='bg-gray-900 text-white border border-gray-600 rounded-md px-3 py-2'
                    >
                        {Array.from({ length: 13 }, (_, i) => (
                            <option key={i} value={i}>
                                {i.toString().padStart(2, '0')}
                            </option>
                        ))}
                    </select>
                </div>

                <div className='flex flex-col'>
                    <label className='text-sm text-gray-300 mb-1'>
                        Minutes
                    </label>
                    <select
                        value={minutes}
                        onChange={(e) => setMinutes(Number(e.target.value))}
                        className='bg-gray-900 text-white border border-gray-600 rounded-md px-3 py-2'
                    >
                        {Array.from({ length: 60 }, (_, i) => (
                            <option key={i} value={i}>
                                {i.toString().padStart(2, '0')}
                            </option>
                        ))}
                    </select>
                </div>

                <Button onClick={addTask}>Add Task</Button>
            </div>

            <div className='w-full max-w-5xl mb-10'>
                <h2 className='text-2xl font-semibold mb-4'>Pending Tasks</h2>
                {pendingTasks.length === 0 && (
                    <p className='text-gray-400'>No pending tasks.</p>
                )}
                {pendingTasks.map((t, index) => (
                    <motion.div
                        key={t.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <Card className='mb-4'>
                            <CardContent className='flex justify-between items-center'>
                                <div>
                                    <h2 className='text-xl font-semibold'>
                                        {t.name}
                                    </h2>
                                    <p className='text-gray-400'>
                                        Due: {format(t.deadline, 'PPPpp')}
                                    </p>
                                    <p className='text-gray-400'>
                                        Burst Time:{' '}
                                        {Math.floor(t.burstTime / 3600)} hr{' '}
                                        {Math.floor((t.burstTime % 3600) / 60)}{' '}
                                        min
                                    </p>
                                </div>
                                <div className='flex gap-2'>
                                    <Button
                                        className='bg-green-600'
                                        onClick={() => markDone(t.id)}
                                    >
                                        Mark Done
                                    </Button>
                                    <Button
                                        className='bg-red-600'
                                        onClick={() => promptDeleteTask(t)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            <div className='w-full max-w-5xl'>
                <h2 className='text-2xl font-semibold mb-4'>Completed Tasks</h2>
                {doneTasks.length === 0 && (
                    <p className='text-gray-400'>No completed tasks.</p>
                )}
                {doneTasks.map((t, index) => (
                    <motion.div
                        key={t.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                    >
                        <Card className='mb-4 opacity-60'>
                            <CardContent className='flex justify-between items-center'>
                                <div>
                                    <h2 className='text-xl font-semibold line-through'>
                                        {t.name}
                                    </h2>
                                    <p className='text-gray-400'>
                                        Due: {format(t.deadline, 'PPPpp')}
                                    </p>
                                    <p className='text-gray-400'>
                                        Burst Time:{' '}
                                        {Math.floor(t.burstTime / 3600)} hr{' '}
                                        {Math.floor((t.burstTime % 3600) / 60)}{' '}
                                        min
                                    </p>
                                </div>
                                <div className='flex gap-2'>
                                    <Button
                                        className='bg-gray-600'
                                        onClick={() => markDone(t.id)}
                                    >
                                        Undo
                                    </Button>
                                    <Button
                                        className='bg-red-600'
                                        onClick={() => promptDeleteTask(t)}
                                    >
                                        Delete
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                ))}
            </div>

            {showConfirm && (
                <div className='fixed inset-0 backdrop-blur-sm bg-black/30 flex items-center justify-center z-50'>
                    <div className='bg-gray-800 border border-gray-700 rounded-lg p-6 text-white w-96'>
                        <h2 className='text-lg font-semibold mb-4'>
                            Confirm Deletion
                        </h2>
                        <p className='mb-6'>
                            Are you sure you want to delete{' '}
                            <span className='font-bold text-red-400'>
                                "{taskToDelete?.name}"
                            </span>
                            ?
                        </p>
                        <div className='flex justify-end gap-4'>
                            <Button
                                className='bg-gray-600'
                                onClick={cancelDelete}
                            >
                                Cancel
                            </Button>
                            <Button
                                className='bg-red-600'
                                onClick={confirmDelete}
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default TaskApp;
