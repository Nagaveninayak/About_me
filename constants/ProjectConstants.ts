import codingImage from "../public/images/codingImage.jpeg";

export const TodoProject = {
    title: "Todo Project",
    description: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos. Loream ips",
    projectLink: "https://github.com/Nagaveninayak/Todo-List",
    tools: [
        {
            mainTitle: "node",
            description: "Node.js backend"
        },
        {
            mainTitle: "react",
            description: "React frontend"
        },
        {
            mainTitle: "mongo",
            description: "MongoDB database"
        },
        {
            mainTitle: "mui",
            description: "Material UI"
        }
    ]
}

export const TicketManagementProject = {
    title: "Ticket Management Project",
    description: "Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam, quos. Loream ips",
    projectLink: "https://github.com/Nagaveninayak/Todo-List",
    tools: [
        {
            mainTitle: "next",
            description: "Next.js frontend"
        },
        {
            mainTitle: "nest",
            description: "NestJS backend"
        },
        {
            mainTitle: "mongo",
            description: "MongoDB database"
        },
        {
            mainTitle: "ts",
            description: "TypeScript"
        }
    ]
}

export const PROJECT_INFORMATION = [
    {title: "Todo", imagePath: codingImage, project: TodoProject },
    {title: "Todo 1", imagePath: codingImage, project: TicketManagementProject },
    {title: "Todo 2", imagePath: codingImage, project: TodoProject },
    {title: "Todo 3", imagePath: codingImage, project: TodoProject },
    {title: "Todo 4", imagePath: codingImage, project: TicketManagementProject },
]
