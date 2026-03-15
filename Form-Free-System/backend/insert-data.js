import taskInterest from "./models/task-interest.js"

/*  
    extract the rollnumber, branch, year from mail
    email format :- rollnumber@branch.collegename.edu.in
    year of study - first two numbers of rollnumber compared with the +4 years
    example :- 24311axxxx@branch(abbrevation).college-name.edu.in
*/

const mapBranch = {
    "cse" : "Computer Science and Engineering",
    "it": "Information Technology",
    "aiml": "Artificial Intelligence and Machine Learning",
    "ds" : "Data Science",
    "cs": "Cyber Security",
    "ece" : "Electronics and Communications Engineering",
}

const mapYear = {
    1: "1st Year",
    2: "2nd Year",
    3: "3rd Year",
    4: "4th Year"
}

export async function insertData(user) {

    let { family_name, email } = user
    const rollnumber = email.slice(0, 10)
    const branch = mapBranch[email.slice(11, 13)]
    let year = parseInt(email.slice(0, 2))
    if(email[4] == '5') {
        year--;
    }
    year += 2000;
    const currentYear = new Date().getFullYear();

    let yearOfStudy = mapYear[currentYear - year]

    console.log(family_name, email, rollnumber, branch, year, yearOfStudy)
    
    try {
        
        
        const existing = await taskInterest.findOne({ 'student.rollNumber': rollnumber });
        if (existing) {
            return { success: false, message: "You have already submitted your interest." };
        }
        
        const newInterest = new taskInterest({
        
            taskId: Math.floor(Math.random()), // random for testing
            student: {
                name: family_name,
                rollNumber: rollnumber,
                branch: branch,
                email: email,
                yearOfStudy: yearOfStudy
            },
        });

        const savedData = await newInterest.save();
        
        console.log("Saved to database~~! ID:", savedData._id);
        return { success: true, data: savedData };

    } catch (error) {
        console.error("Insert Error:", error.message);
        return { success: false, error: error }; 
    }
}