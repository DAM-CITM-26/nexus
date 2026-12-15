// src/pages/EditTaskPage.jsx
import Header from '../components/Header';
import BottomNav from '../components/BottomNav';
import TextInput from '../components/TextInput';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import ToggleSwitch from '../components/ToggleSwitch';
import ReminderPanel from '../components/ReminderPanel';
import WheelColumn from '../components/WheelColumn';
import NoEncontrada from './noPageFound';
import { NO_EXISTE } from '../utils/tasksAPI';
import { useTasksContext } from '../context/TasksContext';
import { useTaskForm } from '../hooks/useTaskForm';

export default function EditTaskPage({ task, error, onNavigate }) {
  const { updateTask } = useTasksContext();
  const { fields, options, handleSubmit } = useTaskForm({
    initialTask: task,
    onSubmitTask: updateTask,
    onNavigate,
  });

  if (error === NO_EXISTE || !task) {
    return <NoEncontrada onNavigate={onNavigate} />;
  }

  return (
    <div className="new-task-page">
      <Header />

      <form className="new-task-form" onSubmit={handleSubmit}>
        <div className="save-btn-container">
          <button type="submit" className="save-event-btn">
            Guardar cambios
          </button>
        </div>

        <TextInput
          variant="title"
          value={fields.title}
          onChange={fields.setTitle}
          placeholder="Título"
        />
        <TextInput
          variant="default"
          value={fields.description}
          onChange={fields.setDescription}
          placeholder="Descripción"
        />

        <div className="badges-location-row">
          <StatusBadge status={fields.status} onChangeStatus={fields.cycleStatus} />
          <PriorityBadge priority={fields.priority} onChangePriority={fields.cyclePriority} />
          <div className="location-input-box">
            <TextInput
              variant="pill"
              value={fields.location}
              onChange={fields.setLocation}
              placeholder="Ubicación"
            />
          </div>
        </div>

        <div className="reminder-section">
          <ToggleSwitch
            checked={fields.hasNotification}
            onChange={fields.setHasNotification}
            label="Recordatorio"
          />
          {fields.hasNotification && (
            <ReminderPanel
              reminderTime={fields.reminderTime}
              onChangeReminderTime={fields.setReminderTime}
              repeat={fields.repeat}
              onChangeRepeat={fields.setRepeat}
            />
          )}
        </div>

        <div className="date-dial-group">
          <div className="dial-col-month">
            <WheelColumn options={options.MONTHS} value={fields.month} onChange={fields.setMonth} variant="peach" visibleRows={5} />
          </div>
          <div className="dial-col-small">
            <WheelColumn options={options.DAYS} value={fields.day} onChange={fields.setDay} variant="gray" visibleRows={5} />
          </div>
          <div className="dial-col-medium">
            <WheelColumn options={options.YEARS} value={fields.year} onChange={fields.setYear} variant="gray" visibleRows={5} />
          </div>
        </div>

        <div className="time-dial-group">
          <div className="dial-col-small">
            <WheelColumn options={options.HOURS} value={fields.hour} onChange={fields.setHour} variant="gray" visibleRows={5} />
          </div>
          <div className="dial-col-small">
            <WheelColumn options={options.MINUTES} value={fields.minute} onChange={fields.setMinute} variant="gray" visibleRows={5} />
          </div>
          <div className="dial-col-small">
            <WheelColumn options={options.PERIODS} value={fields.period} onChange={fields.setPeriod} variant="gray" visibleRows={3} />
          </div>
        </div>
      </form>

      <BottomNav activeTab="home" onNavigate={onNavigate} />
    </div>
  );
}