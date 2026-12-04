import "server-only";

export const challengeBank = [
  // ─────────────────────────────────────────────
  // JAVASCRIPT — BEGINNER
  // ─────────────────────────────────────────────
  {
    id: "js-beginner-001",
    language: "javascript",
    difficulty: "beginner",
    title: "Predict the output",
    type: "output",
    prompt: "What will this JavaScript expression print?",
    code: `console.log(1 + "2");`,
    options: ["3", '"12"', "NaN", "TypeError"],
    correctAnswer: '"12"',
    explanation:
      "When a number is added to a string, JavaScript converts the number to a string and concatenates both values.",
  },
  {
    id: "js-beginner-002",
    language: "javascript",
    difficulty: "beginner",
    title: "Understand typeof",
    type: "output",
    prompt: "What does this expression return?",
    code: `console.log(typeof 42);`,
    options: ['"string"', '"number"', '"integer"', '"object"'],
    correctAnswer: '"number"',
    explanation:
      "The typeof operator returns the string 'number' for numeric values in JavaScript.",
  },
  {
    id: "js-beginner-003",
    language: "javascript",
    difficulty: "beginner",
    title: "Work with arrays",
    type: "output",
    prompt: "What is printed after this operation?",
    code: `const fruits = ["apple", "banana"];
fruits.push("mango");
console.log(fruits.length);`,
    options: ["1", "2", "3", "4"],
    correctAnswer: "3",
    explanation:
      "push() adds an element to the end of an array. The array now contains three elements.",
  },
  {
    id: "js-beginner-004",
    language: "javascript",
    difficulty: "beginner",
    title: "Understand equality",
    type: "output",
    prompt: "What does this comparison print?",
    code: `console.log(5 === "5");`,
    options: ["true", "false", "undefined", "TypeError"],
    correctAnswer: "false",
    explanation:
      "Strict equality (===) compares both value and type. A number and a string are different types.",
  },

  // ─────────────────────────────────────────────
  // JAVASCRIPT — INTERMEDIATE
  // ─────────────────────────────────────────────
  {
    id: "js-intermediate-001",
    language: "javascript",
    difficulty: "intermediate",
    title: "Find the bug",
    type: "debug",
    prompt: "Why does this function return undefined?",
    code: `function getUser() {
  const user = { name: "Alex" };
  { name: user.name };
}

console.log(getUser());`,
    options: [
      "The object is invalid",
      "The function has no return statement",
      "The name property is missing",
      "console.log cannot print objects",
    ],
    correctAnswer: "The function has no return statement",
    explanation:
      "The function creates an object expression inside a block but never returns it. Add return before the object.",
  },
  {
    id: "js-intermediate-002",
    language: "javascript",
    difficulty: "intermediate",
    title: "Understand array mapping",
    type: "output",
    prompt: "What does this code print?",
    code: `const numbers = [1, 2, 3];
const doubled = numbers.map((n) => n * 2);
console.log(doubled);`,
    options: ["[1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]", "undefined"],
    correctAnswer: "[2, 4, 6]",
    explanation:
      "map() creates a new array by applying the callback to every element. Each number is multiplied by two.",
  },
  {
    id: "js-intermediate-003",
    language: "javascript",
    difficulty: "intermediate",
    title: "Understand closures",
    type: "output",
    prompt: "What does the second call return?",
    code: `function createCounter() {
  let count = 0;
  return () => ++count;
}

const counter = createCounter();
console.log(counter());
console.log(counter());`,
    options: ["0", "1", "2", "undefined"],
    correctAnswer: "2",
    explanation:
      "The returned function closes over the count variable. The first call increments it to 1 and the second increments it to 2.",
  },
  {
    id: "js-intermediate-004",
    language: "javascript",
    difficulty: "intermediate",
    title: "Fix the async handling",
    type: "implementation",
    prompt:
      "Which option correctly waits for the promise before logging its resolved value?",
    code: `function getData() {
  return Promise.resolve("Ready");
}`,
    options: [
      "console.log(getData());",
      "getData().then((value) => console.log(value));",
      "console.log(await getData()); outside an async function",
      "getData().value;",
    ],
    correctAnswer: "getData().then((value) => console.log(value));",
    explanation:
      "The then() method registers a callback that receives the resolved promise value. The other options do not correctly wait for the result.",
  },

  // ─────────────────────────────────────────────
  // JAVASCRIPT — ADVANCED
  // ─────────────────────────────────────────────
  {
    id: "js-advanced-001",
    language: "javascript",
    difficulty: "advanced",
    title: "Choose the correct implementation",
    type: "implementation",
    prompt:
      "Which implementation creates a new array containing only unique values?",
    code: `const values = [1, 2, 2, 3, 3];`,
    options: [
      "values.filter((value, index) => values.indexOf(value) === index)",
      "values.map((value) => value)",
      "values.slice(0, 3)",
      "values.sort()",
    ],
    correctAnswer:
      "values.filter((value, index) => values.indexOf(value) === index)",
    explanation:
      "filter keeps the first occurrence of each value because indexOf returns the index of its first occurrence.",
  },
  {
    id: "js-advanced-002",
    language: "javascript",
    difficulty: "advanced",
    title: "Understand the event loop",
    type: "output",
    prompt: "What is the output order?",
    code: `console.log("A");

setTimeout(() => console.log("B"), 0);

Promise.resolve().then(() => console.log("C"));

console.log("D");`,
    options: ["A, B, C, D", "A, D, C, B", "A, C, D, B", "D, A, B, C"],
    correctAnswer: "A, D, C, B",
    explanation:
      "Synchronous code runs first (A and D). Promise callbacks run as microtasks before the setTimeout callback, which runs as a task.",
  },
  {
    id: "js-advanced-003",
    language: "javascript",
    difficulty: "advanced",
    title: "Understand reduce",
    type: "output",
    prompt: "What value is returned by this expression?",
    code: `const values = [2, 3, 4];

const result = values.reduce(
  (total, value) => total + value,
  10
);

console.log(result);`,
    options: ["9", "10", "19", "24"],
    correctAnswer: "19",
    explanation:
      "reduce starts with the initial accumulator value 10, then adds 2, 3, and 4, resulting in 19.",
  },
  {
    id: "js-advanced-004",
    language: "javascript",
    difficulty: "advanced",
    title: "Choose safe property access",
    type: "implementation",
    prompt:
      "Which expression safely reads the city when user or address might be nullish?",
    code: `const user = {
  address: {
    city: "Surat"
  }
};`,
    options: [
      "user.address.city",
      "user?.address?.city",
      "user..address.city",
      "user &&.address.city",
    ],
    correctAnswer: "user?.address?.city",
    explanation:
      "Optional chaining safely stops property access when user or address is null or undefined instead of throwing an error.",
  },

  // ─────────────────────────────────────────────
  // TYPESCRIPT — BEGINNER
  // ─────────────────────────────────────────────
  {
    id: "ts-beginner-001",
    language: "typescript",
    difficulty: "beginner",
    title: "Understand type inference",
    type: "output",
    prompt: "What type does TypeScript infer for this variable?",
    code: `const score = 100;`,
    options: ["string", "number", "boolean", "any"],
    correctAnswer: "number",
    explanation:
      "TypeScript infers the variable's type from its initial value. Here, the value is a number.",
  },
  {
    id: "ts-beginner-002",
    language: "typescript",
    difficulty: "beginner",
    title: "Identify a string type",
    type: "debug",
    prompt: "Which value can be assigned without a type error?",
    code: `let username: string = "Alex";`,
    options: ["25", "true", '"Sam"', "null"],
    correctAnswer: '"Sam"',
    explanation:
      "The variable is explicitly typed as string, so a string value such as 'Sam' is valid.",
  },
  {
    id: "ts-beginner-003",
    language: "typescript",
    difficulty: "beginner",
    title: "Understand boolean types",
    type: "output",
    prompt: "What type is assigned to isActive?",
    code: `const isActive: boolean = true;`,
    options: ["string", "number", "boolean", "object"],
    correctAnswer: "boolean",
    explanation: "The boolean type represents true or false values.",
  },
  {
    id: "ts-beginner-004",
    language: "typescript",
    difficulty: "beginner",
    title: "Type an array",
    type: "implementation",
    prompt: "Which declaration creates an array containing numbers only?",
    code: `// Create a number array`,
    options: [
      "const scores: number[] = [10, 20];",
      "const scores: string[] = [10, 20];",
      "const scores: boolean[] = [10, 20];",
      "const scores: number = [10, 20];",
    ],
    correctAnswer: "const scores: number[] = [10, 20];",
    explanation:
      "The number[] syntax declares an array whose elements must be numbers.",
  },

  // ─────────────────────────────────────────────
  // TYPESCRIPT — INTERMEDIATE
  // ─────────────────────────────────────────────
  {
    id: "ts-intermediate-001",
    language: "typescript",
    difficulty: "intermediate",
    title: "Fix the type error",
    type: "debug",
    prompt: "What is the problem with this assignment?",
    code: `let age: number = 25;
age = "twenty-six";`,
    options: [
      "The variable must use const",
      "A string is assigned to a number variable",
      "TypeScript does not support reassignment",
      "The number type cannot store integers",
    ],
    correctAnswer: "A string is assigned to a number variable",
    explanation:
      "The variable is explicitly typed as number. Assigning a string violates that declared type.",
  },
  {
    id: "ts-intermediate-002",
    language: "typescript",
    difficulty: "intermediate",
    title: "Understand optional properties",
    type: "implementation",
    prompt: "Which interface makes email an optional string property?",
    code: `interface User {
  name: string;
}`,
    options: [
      "interface User { name: string; email?: string; }",
      "interface User { name?: string; email: string; }",
      "interface User { name: string; email: number; }",
      "interface User { name: string; email!: string; }",
    ],
    correctAnswer: "interface User { name: string; email?: string; }",
    explanation:
      "The question mark after a property name makes it optional. If supplied, email must still be a string.",
  },
  {
    id: "ts-intermediate-003",
    language: "typescript",
    difficulty: "intermediate",
    title: "Narrow a union type",
    type: "implementation",
    prompt: "Which condition safely narrows this value to a string?",
    code: `function printValue(value: string | number) {
  // Check the value's type
}`,
    options: [
      'if (typeof value === "string") { console.log(value.toUpperCase()); }',
      "if (value === string) { console.log(value.toUpperCase()); }",
      "if (value.type === string) { console.log(value.toUpperCase()); }",
      "if (value instanceof string) { console.log(value.toUpperCase()); }",
    ],
    correctAnswer:
      'if (typeof value === "string") { console.log(value.toUpperCase()); }',
    explanation:
      "typeof performs runtime type checking and narrows the union to string inside the condition.",
  },
  {
    id: "ts-intermediate-004",
    language: "typescript",
    difficulty: "intermediate",
    title: "Understand type aliases",
    type: "implementation",
    prompt: "Which declaration correctly creates a type alias for a user ID?",
    code: `// Create a type named UserId`,
    options: [
      "type UserId = number;",
      "interface UserId = number;",
      "const UserId: type = number;",
      "type = UserId number;",
    ],
    correctAnswer: "type UserId = number;",
    explanation:
      "The type keyword creates a type alias. UserId can now be used wherever a number is expected.",
  },

  // ─────────────────────────────────────────────
  // TYPESCRIPT — ADVANCED
  // ─────────────────────────────────────────────
  {
    id: "ts-advanced-001",
    language: "typescript",
    difficulty: "advanced",
    title: "Choose the generic function",
    type: "implementation",
    prompt:
      "Which function safely returns the first element while preserving the array's element type?",
    code: `// Expected: first(["a", "b"]) returns a string | undefined`,
    options: [
      "function first<T>(items: T[]): T | undefined { return items[0]; }",
      "function first(items: any[]): any { return items[0]; }",
      "function first<T>(items: T[]): string { return items[0]; }",
      "function first(items: unknown[]): unknown[] { return items; }",
    ],
    correctAnswer:
      "function first<T>(items: T[]): T | undefined { return items[0]; }",
    explanation:
      "The generic T preserves the input element type. T | undefined also correctly represents an empty array.",
  },
  {
    id: "ts-advanced-002",
    language: "typescript",
    difficulty: "advanced",
    title: "Understand keyof",
    type: "output",
    prompt: "What does keyof User represent?",
    code: `type User = {
  id: number;
  name: string;
};

type UserKeys = keyof User;`,
    options: ['"id" | "name"', "number | string", "User[]", "never"],
    correctAnswer: '"id" | "name"',
    explanation:
      "keyof creates a union of an object's property keys. Here, the result is 'id' | 'name'.",
  },
  {
    id: "ts-advanced-003",
    language: "typescript",
    difficulty: "advanced",
    title: "Use utility types",
    type: "implementation",
    prompt: "Which utility type makes every property of User optional?",
    code: `type User = {
  id: number;
  name: string;
};`,
    options: [
      "Partial<User>",
      "Required<User>",
      "Readonly<User>",
      "Pick<User>",
    ],
    correctAnswer: "Partial<User>",
    explanation:
      "Partial<T> creates a type with all properties of T marked optional.",
  },
  {
    id: "ts-advanced-004",
    language: "typescript",
    difficulty: "advanced",
    title: "Understand discriminated unions",
    type: "implementation",
    prompt:
      "Which condition correctly narrows this union to the success variant?",
    code: `type Result =
  | { status: "success"; data: string }
  | { status: "error"; message: string };

function handle(result: Result) {
  // Narrow to success
}`,
    options: [
      'if (result.status === "success") { console.log(result.data); }',
      "if (result.data) { console.log(result.data); }",
      'if (result.status === "error") { console.log(result.data); }',
      "if (typeof result === string) { console.log(result.data); }",
    ],
    correctAnswer:
      'if (result.status === "success") { console.log(result.data); }',
    explanation:
      "The shared literal status property acts as a discriminant. Checking its value narrows the union to the success variant.",
  },

  // ─────────────────────────────────────────────
  // PYTHON — BEGINNER
  // ─────────────────────────────────────────────
  {
    id: "py-beginner-001",
    language: "python",
    difficulty: "beginner",
    title: "Predict the output",
    type: "output",
    prompt: "What does this Python code print?",
    code: `numbers = [1, 2, 3]
print(numbers[-1])`,
    options: ["1", "2", "3", "IndexError"],
    correctAnswer: "3",
    explanation:
      "Python supports negative indexing. Index -1 refers to the last element in a sequence.",
  },
  {
    id: "py-beginner-002",
    language: "python",
    difficulty: "beginner",
    title: "Understand string length",
    type: "output",
    prompt: "What does this code print?",
    code: `name = "Python"
print(len(name))`,
    options: ["5", "6", "7", "None"],
    correctAnswer: "6",
    explanation:
      "len() returns the number of characters in a string. Python contains six characters here.",
  },
  {
    id: "py-beginner-003",
    language: "python",
    difficulty: "beginner",
    title: "Work with lists",
    type: "output",
    prompt: "What is printed after append()?",
    code: `numbers = [1, 2]
numbers.append(3)
print(numbers)`,
    options: ["[1, 2]", "[3, 1, 2]", "[1, 2, 3]", "[1, 3]"],
    correctAnswer: "[1, 2, 3]",
    explanation:
      "append() adds the supplied value to the end of the existing list.",
  },
  {
    id: "py-beginner-004",
    language: "python",
    difficulty: "beginner",
    title: "Understand conditional expressions",
    type: "output",
    prompt: "What does this code print?",
    code: `age = 20

if age >= 18:
    print("Adult")
else:
    print("Minor")`,
    options: ["Adult", "Minor", "True", "None"],
    correctAnswer: "Adult",
    explanation:
      "The condition age >= 18 is true for 20, so the first branch executes.",
  },

  // ─────────────────────────────────────────────
  // PYTHON — INTERMEDIATE
  // ─────────────────────────────────────────────
  {
    id: "py-intermediate-001",
    language: "python",
    difficulty: "intermediate",
    title: "Find the loop bug",
    type: "debug",
    prompt: "Why does this loop skip the final number 3?",
    code: `for number in range(1, 3):
    print(number)`,
    options: [
      "range cannot use integers",
      "The stop value is exclusive",
      "print only accepts strings",
      "Python loops start at index 0",
    ],
    correctAnswer: "The stop value is exclusive",
    explanation:
      "The stop argument in range is exclusive. Use range(1, 4) to include 3.",
  },
  {
    id: "py-intermediate-002",
    language: "python",
    difficulty: "intermediate",
    title: "Understand list comprehensions",
    type: "output",
    prompt: "What does this expression produce?",
    code: `numbers = [1, 2, 3, 4]
result = [n * 2 for n in numbers if n > 2]
print(result)`,
    options: ["[2, 4]", "[6, 8]", "[1, 2, 3, 4]", "[3, 4]"],
    correctAnswer: "[6, 8]",
    explanation:
      "The comprehension selects numbers greater than 2 (3 and 4) and multiplies each by 2.",
  },
  {
    id: "py-intermediate-003",
    language: "python",
    difficulty: "intermediate",
    title: "Fix dictionary access",
    type: "debug",
    prompt: "Which method safely reads a missing key without raising KeyError?",
    code: `user = {"name": "Alex"}
city = user["city"]`,
    options: [
      'user.get("city")',
      'user.fetch("city")',
      'user.read("city")',
      'user.find("city")',
    ],
    correctAnswer: 'user.get("city")',
    explanation:
      "dict.get() returns None by default when a key is missing, instead of raising KeyError.",
  },
  {
    id: "py-intermediate-004",
    language: "python",
    difficulty: "intermediate",
    title: "Understand tuple unpacking",
    type: "output",
    prompt: "What does this code print?",
    code: `coordinates = (10, 20)
x, y = coordinates
print(y)`,
    options: ["10", "20", "(10, 20)", "None"],
    correctAnswer: "20",
    explanation:
      "Tuple unpacking assigns the first element to x and the second element to y.",
  },

  // ─────────────────────────────────────────────
  // PYTHON — ADVANCED
  // ─────────────────────────────────────────────
  {
    id: "py-advanced-001",
    language: "python",
    difficulty: "advanced",
    title: "Understand mutable defaults",
    type: "output",
    prompt: "What is printed by the second call?",
    code: `def add_item(item, items=[]):
    items.append(item)
    return items

print(add_item(1))
print(add_item(2))`,
    options: ["[2]", "[1, 2]", "[1]", "TypeError"],
    correctAnswer: "[1, 2]",
    explanation:
      "Default arguments are evaluated once when the function is defined. Both calls reuse the same list. Use None as the default and create a new list inside the function instead.",
  },
  {
    id: "py-advanced-002",
    language: "python",
    difficulty: "advanced",
    title: "Understand generators",
    type: "output",
    prompt: "What does the first next() call return?",
    code: `def numbers():
    yield 10
    yield 20

generator = numbers()
print(next(generator))`,
    options: ["0", "10", "20", "None"],
    correctAnswer: "10",
    explanation:
      "A generator pauses at each yield statement. The first next() call resumes it and returns the first yielded value, 10.",
  },
  {
    id: "py-advanced-003",
    language: "python",
    difficulty: "advanced",
    title: "Choose safe resource handling",
    type: "implementation",
    prompt:
      "Which approach automatically closes a file after reading, even if an exception occurs?",
    code: `# Read data from example.txt`,
    options: [
      'with open("example.txt") as file: data = file.read()',
      'file = open("example.txt"); data = file.read()',
      'open("example.txt").read() without managing the file',
      "file.close() before file.read()",
    ],
    correctAnswer: 'with open("example.txt") as file: data = file.read()',
    explanation:
      "The with statement uses a context manager that closes the file automatically when the block exits, including when an exception occurs.",
  },
  {
    id: "py-advanced-004",
    language: "python",
    difficulty: "advanced",
    title: "Understand decorators",
    type: "output",
    prompt: "What does this code print?",
    code: `def announce(func):
    def wrapper():
        print("Start")
        func()
    return wrapper

@announce
def greet():
    print("Hello")

greet()`,
    options: ["Hello, Start", "Start, Hello", "Start only", "TypeError"],
    correctAnswer: "Start, Hello",
    explanation:
      "The decorator replaces greet with wrapper. Calling greet() runs wrapper, which prints Start before calling the original function.",
  },

  // ─────────────────────────────────────────────
  // JAVASCRIPT — BEGINNER (5)
  // ─────────────────────────────────────────────
  {
    id: "js-beginner-005",
    language: "javascript",
    difficulty: "beginner",
    title: "Understand let and const",
    type: "output",
    prompt: "What happens when this code runs?",
    code: `const score = 10;
score = 20;
console.log(score);`,
    options: ["20", "10", "undefined", "TypeError"],
    correctAnswer: "TypeError",
    explanation:
      "A variable declared with const cannot be reassigned. Attempting to assign a new value throws a TypeError.",
  },

  // ─────────────────────────────────────────────
  // JAVASCRIPT — INTERMEDIATE (5)
  // ─────────────────────────────────────────────
  {
    id: "js-intermediate-005",
    language: "javascript",
    difficulty: "intermediate",
    title: "Understand filter",
    type: "output",
    prompt: "What does this code print?",
    code: `const numbers = [1, 2, 3, 4, 5];
const result = numbers.filter((number) => number % 2 === 0);
console.log(result);`,
    options: ["[1, 3, 5]", "[2, 4]", "[1, 2, 3, 4, 5]", "[0, 2, 4]"],
    correctAnswer: "[2, 4]",
    explanation:
      "filter() creates a new array containing only elements that pass the condition. Here, only even numbers are included.",
  },

  // ─────────────────────────────────────────────
  // JAVASCRIPT — ADVANCED (5)
  // ─────────────────────────────────────────────
  {
    id: "js-advanced-005",
    language: "javascript",
    difficulty: "advanced",
    title: "Understand Promise.all",
    type: "output",
    prompt: "What does Promise.all return when every promise resolves?",
    code: `const tasks = [
  Promise.resolve("A"),
  Promise.resolve("B"),
];

Promise.all(tasks).then(console.log);`,
    options: [
      '["B", "A"]',
      '["A", "B"]',
      '"A", "B" as separate values',
      "A rejected promise",
    ],
    correctAnswer: '["A", "B"]',
    explanation:
      "Promise.all resolves with an array of results in the same order as the input promises, regardless of their completion order.",
  },

  // ─────────────────────────────────────────────
  // TYPESCRIPT — BEGINNER (5)
  // ─────────────────────────────────────────────
  {
    id: "ts-beginner-005",
    language: "typescript",
    difficulty: "beginner",
    title: "Understand union types",
    type: "implementation",
    prompt:
      "Which declaration allows a variable to store either a string or a number?",
    code: `// Declare a value that accepts both types`,
    options: [
      "let value: string | number;",
      "let value: string & number;",
      "let value: string + number;",
      "let value: union<string, number>;",
    ],
    correctAnswer: "let value: string | number;",
    explanation:
      "The pipe symbol creates a union type, allowing the variable to hold a value matching either string or number.",
  },

  // ─────────────────────────────────────────────
  // TYPESCRIPT — INTERMEDIATE (5)
  // ─────────────────────────────────────────────
  {
    id: "ts-intermediate-005",
    language: "typescript",
    difficulty: "intermediate",
    title: "Use readonly properties",
    type: "implementation",
    prompt:
      "Which property declaration prevents reassignment after initialization?",
    code: `interface Product {
  // Declare an immutable id
}`,
    options: [
      "id: readonly number;",
      "readonly id: number;",
      "constant id: number;",
      "immutable id: number;",
    ],
    correctAnswer: "readonly id: number;",
    explanation:
      "The readonly modifier prevents a property from being reassigned after the object has been initialized.",
  },

  // ─────────────────────────────────────────────
  // TYPESCRIPT — ADVANCED (5)
  // ─────────────────────────────────────────────
  {
    id: "ts-advanced-005",
    language: "typescript",
    difficulty: "advanced",
    title: "Understand conditional types",
    type: "implementation",
    prompt: "What does this conditional type produce when T is string?",
    code: `type IsString<T> = T extends string ? true : false;

type Result = IsString<string>;`,
    options: ["false", "true", "string", "never"],
    correctAnswer: "true",
    explanation:
      "A conditional type checks whether T extends string. Since T is string, the true branch is selected.",
  },

  // ─────────────────────────────────────────────
  // PYTHON — BEGINNER (5)
  // ─────────────────────────────────────────────
  {
    id: "py-beginner-005",
    language: "python",
    difficulty: "beginner",
    title: "Understand dictionary keys",
    type: "output",
    prompt: "What does this code print?",
    code: `person = {"name": "Alex", "age": 25}
print(person["name"])`,
    options: ["Alex", "name", "25", "KeyError"],
    correctAnswer: "Alex",
    explanation:
      "Dictionary keys are used to access their associated values. The key name maps to the string Alex.",
  },

  // ─────────────────────────────────────────────
  // PYTHON — INTERMEDIATE (5)
  // ─────────────────────────────────────────────
  {
    id: "py-intermediate-005",
    language: "python",
    difficulty: "intermediate",
    title: "Understand lambda functions",
    type: "output",
    prompt: "What does this expression return?",
    code: `multiply = lambda a, b: a * b
print(multiply(4, 3))`,
    options: ["7", "12", "43", "None"],
    correctAnswer: "12",
    explanation:
      "A lambda creates a small anonymous function. Here it multiplies its two arguments, 4 and 3.",
  },

  // ─────────────────────────────────────────────
  // PYTHON — ADVANCED (5)
  // ─────────────────────────────────────────────
  {
    id: "py-advanced-005",
    language: "python",
    difficulty: "advanced",
    title: "Understand exception handling",
    type: "output",
    prompt: "What does this code print?",
    code: `try:
    result = 10 / 0
except ZeroDivisionError:
    result = "Cannot divide"
finally:
    print("Finished")

print(result)`,
    options: [
      "Finished followed by Cannot divide",
      "Cannot divide followed by Finished",
      "ZeroDivisionError",
      "Finished only",
    ],
    correctAnswer: "Finished followed by Cannot divide",
    explanation:
      "Division by zero raises ZeroDivisionError, so the except block assigns the message. The finally block runs before execution continues to print the result.",
  },
] as const;

export type Challenge = (typeof challengeBank)[number];
