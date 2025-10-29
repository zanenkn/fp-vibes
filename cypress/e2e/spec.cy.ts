const testTasks = [
  {
    id: "task-1",
    title: "Complete project documentation",
    description: "Write comprehensive docs for the new feature",
    completed: false,
    createdAt: new Date("2024-01-15T10:00:00Z").toISOString(),
    completedAt: undefined,
  },
  {
    id: "task-2",
    title: "Review code changes",
    description: "Review pull request #123",
    completed: true,
    createdAt: new Date("2024-01-14T14:30:00Z").toISOString(),
    completedAt: new Date("2024-01-15T09:00:00Z").toISOString(),
  },
  {
    id: "task-3",
    title: "Update dependencies",
    description: "Update all npm packages to latest versions",
    completed: false,
    createdAt: new Date("2024-01-16T08:00:00Z").toISOString(),
    completedAt: undefined,
  },
];

describe("Task list page", () => {
  describe("elements", () => {
    describe("add task form", () => {
      it("displays the add task form with required fields", () => {
        cy.visit("http://localhost:5173/");

        // Verify the form is displayed
        cy.get("[data-cy=add-task-form]").should("be.visible");

        // Verify title field is displayed and required
        cy.get("[data-cy=task-title-input]")
          .should("be.visible")
          .should("have.attr", "required");

        // Verify description field is displayed and optional (not required)
        cy.get("[data-cy=task-description-input]")
          .should("be.visible")
          .should("not.have.attr", "required");

        // Verify button is displayed
        cy.get("[data-cy=add-task-button]").should("be.visible");
      });
    });

    describe("empty state", () => {
      it("displays empty state when no tasks exist", () => {
        // Clear localStorage to ensure no tasks exist
        cy.clearLocalStorage();
        cy.visit("http://localhost:5173/");

        // Verify the tasks count shows 0
        cy.get("[data-cy=tasks-count]").should("contain", "Your Tasks (0)");

        // Verify the empty state message is displayed
        cy.get("[data-cy=no-tasks-message]")
          .should("be.visible")
          .should("contain", "No tasks yet. Create your first task!");

        // Verify no task items are displayed
        cy.get("[data-cy=task-list]").should("not.exist");
      });
    });
    describe("tasks", () => {
      it("displays tasks in a list", () => {
        // Set up localStorage with several tasks
        cy.window().then((win) => {
          win.localStorage.setItem(
            "task-manager-tasks",
            JSON.stringify(testTasks)
          );
        });

        cy.visit("http://localhost:5173/");

        // Verify the tasks count shows 3
        cy.get("[data-cy=tasks-count]").should("contain", "Your Tasks (3)");

        // Verify the task list is displayed
        cy.get("[data-cy=task-list]").should("be.visible");

        // Verify all tasks are displayed
        cy.get("[data-cy-task-item]").should("have.length", 3);
      });

      it("displays uncompleted task correctly", () => {
        // Set up localStorage with test tasks
        cy.window().then((win) => {
          win.localStorage.setItem(
            "task-manager-tasks",
            JSON.stringify(testTasks)
          );
        });

        cy.visit("http://localhost:5173/");

        // Get the first task by its ID
        cy.get("[data-cy-task-item=task-1]").within(() => {
          // Verify checkbox is unchecked
          cy.get("[data-cy=task-checkbox]").should(
            "not.have.attr",
            "data-state",
            "checked"
          );

          // Verify text is not strikethrough
          cy.get("[data-cy=task-title]").should(
            "not.have.css",
            "text-decoration",
            "line-through"
          );

          // Verify it has a pending status badge
          cy.get("[data-cy=task-status]").should("contain", "Pending");
        });
      });

      it("displays completed task correctly", () => {
        // Set up localStorage with test tasks
        cy.window().then((win) => {
          win.localStorage.setItem(
            "task-manager-tasks",
            JSON.stringify(testTasks)
          );
        });

        cy.visit("http://localhost:5173/");

        // Get the second task by its ID (task-2 is completed)
        cy.get("[data-cy-task-item=task-2]").within(() => {
          // Verify checkbox is checked
          cy.get("[data-cy=task-checkbox]").should(
            "have.attr",
            "data-state",
            "checked"
          );

          // Verify text is strikethrough
          cy.get("[data-cy=task-title]").should(
            "have.css",
            "text-decoration",
            "line-through"
          );

          // Verify it has a completed status badge
          cy.get("[data-cy=task-status]").should("contain", "Completed");
        });
      });
    });
  });
  describe("add task", () => {
    it("successfully adds a new task", () => {
      // Set up localStorage with no tasks
      cy.clearLocalStorage();
      cy.visit("http://localhost:5173/");

      // Assert that no tasks are displayed
      cy.get("[data-cy=tasks-count]").should("contain", "Your Tasks (0)");
      cy.get("[data-cy=no-tasks-message]")
        .should("be.visible")
        .should("contain", "No tasks yet. Create your first task!");

      // Fill in the form with a new task
      cy.get("[data-cy=task-title-input]").type("Learn functional programming");
      cy.get("[data-cy=task-description-input]").type(
        "Study monads and functors"
      );

      // Click the button to add the task
      cy.get("[data-cy=add-task-button]").click();

      // Assert that the task is displayed
      cy.get("[data-cy=tasks-count]").should("contain", "Your Tasks (1)");
      cy.get("[data-cy=task-list]").should("be.visible");
      cy.get("[data-cy-task-item]").should("have.length", 1);
      cy.get("[data-cy=task-title]").should(
        "contain",
        "Learn functional programming"
      );
      cy.get("[data-cy=task-status]").should("contain", "Pending");

      // Verify form is reset
      cy.get("[data-cy=task-title-input]").should("have.value", "");
      cy.get("[data-cy=task-description-input]").should("have.value", "");
    });

    it("fails to add a new task with an empty title", () => {
      // Set up localStorage with no tasks
      cy.clearLocalStorage();
      cy.visit("http://localhost:5173/");

      // Assert that no tasks are displayed
      cy.get("[data-cy=tasks-count]").should("contain", "Your Tasks (0)");
      cy.get("[data-cy=no-tasks-message]")
        .should("be.visible")
        .should("contain", "No tasks yet. Create your first task!");

      // Fill in the form with description but no title
      cy.get("[data-cy=task-description-input]").type("This task has no title");

      // Click the button to add the task
      cy.get("[data-cy=add-task-button]").click();

      // Assert that HTML5 validation prevents form submission
      // The required input should show validation message
      cy.get("[data-cy=task-title-input]").should("have.attr", "required");
      cy.get("[data-cy=task-title-input]").then(($input) => {
        expect(($input[0] as HTMLInputElement).checkValidity()).to.be.false;
      });

      // Assert that the task is not displayed
      cy.get("[data-cy=tasks-count]").should("contain", "Your Tasks (0)");
      cy.get("[data-cy=no-tasks-message]")
        .should("be.visible")
        .should("contain", "No tasks yet. Create your first task!");
      cy.get("[data-cy=task-list]").should("not.exist");
    });
  });
  describe.skip("delete task", () => {
    it("successfully deletes a task", () => {
      // Arrange - Act - Assert pattern for testing

      // ARRANGE: set up the local storage with test tasks
      cy.window().then((win) => {
        win.localStorage.setItem(
          "task-manager-tasks",
          JSON.stringify(testTasks)
        );
      });

      cy.visit("http://localhost:5173/");

      // (ASSERT: assert that the tasks are displayed (task count is 3) )

      // ACT: click the delete button to delete the first task

      // ASSERT:
      // assert that the tasks count is 2
      // assert that the task deleted is not displayed
      // assert that the other tasks are displayed
    });
  });
  describe.skip("complete task", () => {
    it("successfully completes a task", () => {
      // Your turn!
      // Arrange
      // Act
      // Assert
    });
  });
});
