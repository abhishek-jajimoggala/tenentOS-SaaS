import { employeeSchema } from "../models/employeeModel.js";
import { taskSchema } from "../models/taskModel.js";
import { employeeCounterSchema } from "../models/employeeCounterModel.js";

// collections created inside every company database
export const tenantModels = { User: employeeSchema, Record: taskSchema, Counter: employeeCounterSchema };