// Pre-built scaffolding — used by exam-list.tsx, course-header.tsx, and the exam/question pages.
export const mockQuestions = {
    "e1111111-1111-1111-1111-111111111111": [
        {
            id: "11111111-1111-1111-1111-111111111111",
            examId: "e1111111-1111-1111-1111-111111111111",
            questionText:
                "Explain the difference between a stack and a queue. Provide use cases for each.",
            orderIndex: 1,
        },
        {
            id: "12222222-2222-2222-2222-222222222222",
            examId: "e1111111-1111-1111-1111-111111111111",
            questionText:
                "What is the time complexity of searching in a balanced binary search tree? Explain why.",
            orderIndex: 2,
        },
    ],
    "e3333333-3333-3333-3333-333333333333": [
        {
            id: "15555555-5555-5555-5555-555555555555",
            examId: "e3333333-3333-3333-3333-333333333333",
            questionText:
                "What is the difference between controlled and uncontrolled components in React?",
            orderIndex: 1,
        },
    ],
};


export type Question = (typeof mockQuestions)["e1111111-1111-1111-1111-111111111111"][0];
