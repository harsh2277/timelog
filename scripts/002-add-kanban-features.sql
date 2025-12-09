-- Migration: Add Kanban and enhanced time tracking features

-- Add priority and position columns to tasks for Kanban ordering
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high'));
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS position INTEGER DEFAULT 0;

-- Add due_date to tasks for better project management
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS due_date DATE;

-- Add project_id directly to time_entries for easier querying
ALTER TABLE time_entries ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE CASCADE;

-- Create index for project_id on time_entries
CREATE INDEX IF NOT EXISTS idx_time_entries_project_id ON time_entries(project_id);

-- Create index for task position and status for Kanban ordering
CREATE INDEX IF NOT EXISTS idx_tasks_status_position ON tasks(status, position);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);

-- Create a function to get total time for a project
CREATE OR REPLACE FUNCTION get_project_total_time(p_project_id UUID)
RETURNS INTEGER AS $$
DECLARE
  total_seconds INTEGER;
BEGIN
  SELECT COALESCE(SUM(duration), 0) INTO total_seconds
  FROM time_entries
  WHERE project_id = p_project_id AND duration IS NOT NULL;
  
  RETURN total_seconds;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to get time entries for a project with task info
CREATE OR REPLACE VIEW project_time_entries AS
SELECT 
  te.id,
  te.user_id,
  te.task_id,
  te.project_id,
  te.start_time,
  te.end_time,
  te.duration,
  te.notes,
  te.created_at,
  t.name as task_name,
  p.name as project_name,
  p.color as project_color
FROM time_entries te
LEFT JOIN tasks t ON te.task_id = t.id
LEFT JOIN projects p ON te.project_id = p.id;

-- Enable RLS on the view
ALTER VIEW project_time_entries SET (security_invoker = on);

-- Create a trigger to auto-populate project_id in time_entries from task
CREATE OR REPLACE FUNCTION set_time_entry_project_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.project_id IS NULL AND NEW.task_id IS NOT NULL THEN
    SELECT project_id INTO NEW.project_id FROM tasks WHERE id = NEW.task_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_set_time_entry_project_id ON time_entries;
CREATE TRIGGER trigger_set_time_entry_project_id
  BEFORE INSERT ON time_entries
  FOR EACH ROW
  EXECUTE FUNCTION set_time_entry_project_id();

-- Update existing time_entries to set project_id from their tasks
UPDATE time_entries te
SET project_id = t.project_id
FROM tasks t
WHERE te.task_id = t.id AND te.project_id IS NULL;
