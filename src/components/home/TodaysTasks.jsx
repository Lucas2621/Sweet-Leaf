import React from "react";
import { Check, Droplets, Scissors, Flower2, Bug, RotateCcw, Beaker } from "lucide-react";
import { format, isToday, isPast, isTomorrow } from "date-fns";
import { motion } from "framer-motion";

const taskIcons = {
  watering: Droplets,
  fertilizing: Beaker,
  pruning: Scissors,
  repotting: Flower2,
  pest_check: Bug,
  rotation: RotateCcw,
};

const taskColors = {
  watering: "bg-blue-50 text-blue-600 border-blue-100",
  fertilizing: "bg-amber-50 text-amber-600 border-amber-100",
  pruning: "bg-emerald-50 text-emerald-600 border-emerald-100",
  repotting: "bg-orange-50 text-orange-600 border-orange-100",
  pest_check: "bg-red-50 text-red-600 border-red-100",
  rotation: "bg-purple-50 text-purple-600 border-purple-100",
};

export default function TodaysTasks({ tasks, onComplete, isLoading }) {
  const todayTasks = tasks.filter(
    (t) => !t.completed && t.due_date && (isToday(new Date(t.due_date)) || isPast(new Date(t.due_date)))
  );

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 bg-muted animate-pulse rounded-2xl" />
        ))}
      </div>
    );
  }

  if (todayTasks.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-3">
          <Check className="w-8 h-8 text-primary" />
        </div>
        <p className="text-sm text-muted-foreground">All caught up! No tasks for today.</p>
      </div>
    );
  }

  const getWhenLabel = (dueDate) => {
    const d = new Date(dueDate);
    if (isToday(d)) return "Today";
    if (isTomorrow(d)) return "Tomorrow";
    if (isPast(d)) return "Overdue";
    return format(d, "MMM d");
  };

  return (
    <div className="space-y-3">
      {todayTasks.map((task, idx) => {
        const Icon = taskIcons[task.task_type] || Check;
        const colors = taskColors[task.task_type] || "bg-muted text-foreground border-border";

        return (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="rounded-2xl border bg-card p-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center ${colors}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-sm">{task.title || task.task_type}</p>
                <p className="text-xs text-muted-foreground">
                  {task.plant_name || task.notes || getWhenLabel(task.due_date)}
                </p>
              </div>
            </div>

            <button
              onClick={() => onComplete?.(task.id)}
              className="text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground"
            >
              Done
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}