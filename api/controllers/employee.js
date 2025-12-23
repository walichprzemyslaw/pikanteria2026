import Employee from "../models/Employee.js";

export const getEmployees = async (req, res, next) => {
  try {
    const employees = await Employee.find();
    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
};
export const getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    res.status(200).json(employee);
  } catch (error) {
    next(error);
  }
};

export const getEmployeesByDate = async (req, res, next) => {
  try {
    const date = new Date();
    date.setUTCMonth(req.params.month);
    date.setUTCDate(req.params.day);
    date.setFullYear(req.params.year);
    date.setUTCHours(0, 0, 0, 0);

    const employees = await Employee.find(
        {
            "workHistory.date": {
                $eq: date,
            },
        }
    );

    const list = await Promise.all(
        employees.map((employee) => {
            // Filter the workHistory array to include only the entry with the specified date
            const filteredWorkHistory = employee.workHistory.filter(
                (entry) => entry.date.getTime() === date.getTime()
            );

            // Create a new object with all employee data and the filtered workHistory entries
            const employeeData = {
                ...employee.toObject(),
                workHistory: filteredWorkHistory, // Include only the filtered workHistory entries
            };

            return employeeData;
        })
    );

    res.status(200).json(list);
} catch (error) {
    next(error);
}
};

export const createEmployee = async (req, res, next) => {
  const newEmployee = new Employee(req.body);

  try {
    const savedEmployee = await newEmployee.save();
    res.status(200).json(savedEmployee);
  } catch (error) {
    next(error);
  }
};
export const updateEmployee = async (req, res, next) => {
  try {
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.status(200).json(updatedEmployee);
  } catch (error) {
    next(error);
  }
};
export const deleteEmployee = async (req, res, next) => {
  try {
    await Employee.findByIdAndDelete(req.params.id);
    res.status(200).json("Employee deleted.");
  } catch (error) {
    next(error);
  }
};
