const express = require("express");
const { ApolloServer } = require("@apollo/server");
const { expressMiddleware } = require("@as-integrations/express5");
const bodyParser = require("body-parser");
const axios = require("axios");
const cors = require("cors");
const { start } = require("node:repl");
const PORT = process.env.PORT || 8000;

async function startApolloServer() {
  const app = express();

  const server = new ApolloServer({
    typeDefs: /* GraphQL */ `
      type User {
        id: ID!
        name: String!
        username: String!
        email: String!
        phone: String!
        website: String!
      }
      type Todo {
        id: ID!
        title: String!
        completed: Boolean!
        user: User!
      }
      type Query {
        getTodos: [Todo!]!
        getUsers: [User!]!
        getUserById(id: ID!): User
      }
    `,
    resolvers: {
      Todo: {
        user: (todo) =>
          axios
            .get(`https://jsonplaceholder.typicode.com/users/${todo.userId}`)
            .then((response) => response.data)
            .catch((error) => {
              console.error(`Error fetching user with id ${id}:`, error);
              throw new Error(`Failed to fetch user with id ${id}`);
            }),
      },
      Query: {
        getTodos: () =>
          axios
            .get("https://jsonplaceholder.typicode.com/todos")
            .then((response) => response.data)
            .catch((error) => {
              console.error("Error fetching todos:", error);
              throw new Error("Failed to fetch todos");
            }),
        getUsers: () =>
          axios
            .get("https://jsonplaceholder.typicode.com/users")
            .then((response) => response.data)
            .catch((error) => {
              console.error("Error fetching users:", error);
              throw new Error("Failed to fetch users");
            }),
        getUserById: (_, { id }) =>
          axios
            .get(`https://jsonplaceholder.typicode.com/users/${id}`)
            .then((response) => response.data)
            .catch((error) => {
              console.error(`Error fetching user with id ${id}:`, error);
              throw new Error(`Failed to fetch user with id ${id}`);
            }),
      },
    },
  });

  await server.start();

  app.use(
    "/graphql",
    cors({
      origin: "http://localhost:3000",
    }),
    express.json(),
    expressMiddleware(server),
  );

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}/graphql`);
  });
}

startApolloServer().catch((error) => {
  console.error("Error starting Apollo Server:", error);
  process.exit(1);
});
