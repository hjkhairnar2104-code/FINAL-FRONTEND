export const makeProb = (id, name, diff) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return {
        id: id.toString(),
        name,
        difficulty: diff,
        link: `https://leetcode.com/problems/${slug}/`,
        gfg: `https://practice.geeksforgeeks.org/problems/${slug}/1`
    };
};

let pid = 2000;
const p = (name, diff) => makeProb(pid++, name, diff);

export const SQL_SHEET_DATA = [
    {
        id: "sql1", title: "Basic Select Operations", problems: [
            p("Recyclable and Low Fat Products", "Easy"),
            p("Find Customer Referee", "Easy"),
            p("Big Countries", "Easy"),
            p("Article Views I", "Easy"),
            p("Invalid Tweets", "Easy"),
            p("Calculate Special Bonus", "Easy"),
            p("Fix Names in a Table", "Easy"),
            p("Patients With a Condition", "Easy"),
            p("Group Sold Products By The Date", "Easy"),
            p("Find Users With Valid E Mails", "Easy"),
            p("Daily Leads and Partners", "Easy"),
            p("Find Followers Count", "Easy")
        ]
    },
    {
        id: "sql2", title: "Basic Joins", problems: [
            p("Replace Employee ID With The Unique Identifier", "Easy"),
            p("Product Sales Analysis I", "Easy"),
            p("Customer Who Visited but Did Not Make Any Transactions", "Easy"),
            p("Rising Temperature", "Easy"),
            p("Average Time of Process per Machine", "Easy"),
            p("Employee Bonus", "Easy"),
            p("Students and Examinations", "Easy"),
            p("Managers with at Least 5 Direct Reports", "Medium"),
            p("Confirmation Rate", "Medium"),
            p("Sales Person", "Easy"),
            p("Top Travellers", "Easy"),
            p("Customer Order Frequency", "Medium")
        ]
    },
    {
        id: "sql3", title: "Aggregate Functions", problems: [
            p("Not Boring Movies", "Easy"),
            p("Average Selling Price", "Easy"),
            p("Project Employees I", "Easy"),
            p("Percentage of Users Attended a Contest", "Easy"),
            p("Queries Quality and Percentage", "Easy"),
            p("Monthly Transactions I", "Medium"),
            p("Immediate Food Delivery II", "Medium"),
            p("Game Play Analysis IV", "Medium"),
            p("User Activity for the Past 30 Days I", "Easy"),
            p("The Latest Login in 2020", "Easy"),
            p("Find Total Time Spent by Each Employee", "Easy"),
            p("Customer Placing the Largest Number of Orders", "Easy"),
            p("Apples & Oranges", "Medium"),
            p("Customer Order Frequency II", "Medium"),
            p("Market Analysis I", "Medium")
        ]
    },
    {
        id: "sql4", title: "Sorting and Grouping", problems: [
            p("Number of Unique Subjects Taught by Each Teacher", "Easy"),
            p("User Activity for the Past 30 Days II", "Easy"),
            p("Classes More Than 5 Students", "Easy"),
            p("Find Followers Count II", "Easy"),
            p("Biggest Single Number", "Easy"),
            p("Customers Who Bought All Products", "Medium"),
            p("Sales Analysis III", "Easy"),
            p("Duplicate Emails", "Easy"),
            p("Actors and Directors Who Cooperated At Least Three Times", "Easy"),
            p("Bank Account Summary II", "Easy"),
            p("Article Views II", "Medium"),
            p("Group Sold Products By The Date II", "Easy")
        ]
    },
    {
        id: "sql5", title: "Advanced Select and Joins", problems: [
            p("The Number of Employees Which Report to Each Employee", "Easy"),
            p("Primary Department for Each Employee", "Easy"),
            p("Triangle Judgement", "Easy"),
            p("Consecutive Numbers", "Medium"),
            p("Product Price at a Given Date", "Medium"),
            p("Last Person to Fit in the Bus", "Medium"),
            p("Count Salary Categories", "Medium"),
            p("Employees Whose Manager Left the Company", "Easy"),
            p("Exchange Seats", "Medium"),
            p("Movie Rating", "Medium"),
            p("Restaurant Growth", "Medium"),
            p("Friend Requests II Who Has the Most Friends", "Medium"),
            p("Investments in 2016", "Medium"),
            p("Department Highest Salary", "Medium"),
            p("Active Businesses", "Medium")
        ]
    },
    {
        id: "sql6", title: "Subqueries", problems: [
            p("Employees With Missing Information", "Easy"),
            p("Rearrange Products Table", "Easy"),
            p("Tree Node", "Medium"),
            p("Second Highest Salary", "Medium"),
            p("Nth Highest Salary", "Medium"),
            p("Rank Scores", "Medium"),
            p("Department Highest Salary II", "Medium"),
            p("Department Top Three Salaries", "Hard"),
            p("Capital Gain Loss", "Medium"),
            p("Top 5 Ninjas", "Medium"),
            p("Human Traffic of Stadium", "Hard"),
            p("Trips and Users", "Hard"),
            p("Games Play Analysis I", "Easy"),
            p("Games Play Analysis II", "Easy"),
            p("Games Play Analysis III", "Medium")
        ]
    },
    {
        id: "sql7", title: "Advanced String Functions / Regex / Clause", problems: [
            p("Fix Names in a Table II", "Easy"),
            p("Patients With a Condition II", "Easy"),
            p("Delete Duplicate Emails", "Easy"),
            p("Second Degree Follower", "Medium"),
            p("Find Users With Valid E Mails II", "Easy"),
            p("List the Products Ordered in a Period", "Easy"),
            p("Product Sales Analysis III", "Medium"),
            p("Find the Team Size", "Medium"),
            p("Friendly Movies Streamed Last Month", "Easy"),
            p("Find the Start and End Number of Continuous Ranges", "Medium"),
            p("Create a Session Bar Chart", "Hard"),
            p("Evaluate Boolean Expression", "Medium"),
            p("Page Recommendations", "Medium"),
            p("Report Contiguous Dates", "Hard"),
            p("Students Report By Geography", "Hard")
        ]
    }
];
