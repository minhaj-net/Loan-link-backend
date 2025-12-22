const express = require("express");
const app = express();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const cors = require("cors");
const port = 3000;
require("dotenv").config();

//Middlewere
app.use(express.json());
app.use(cors());

// Create a MongoClient with a MongoClientOptions object to set the Stable API version

const uri = `mongodb+srv://${process.env.DATABASE_USER}:${process.env.DATABASE_PASS}@cluster0.iesbwy6.mongodb.net/?appName=Cluster0`;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
app.get("/", (req, res) => {
  res.send("Hello World!");
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();
    const db = client.db("loanLInkDb");
    const loansCollection = db.collection("loans");
    const applicationCollection = db.collection("applicationCollection");
    const userCollection = db.collection("user");
    //user related APIs
    app.post("/user", async (req, res) => {
      try {
        const userData = req.body;
        userData.created_at = new Date().toISOString();
        userData.last_loggedIn = new Date().toISOString();
        userData.role = userData.role || "borrower";

        const query = { email: userData.email };
        const alreadyExists = await userCollection.findOne(query);
        console.log("user already exits in database ", !!alreadyExists);
        if (alreadyExists) {
          console.log("Updatinf user info.........");
          const result = await userCollection.updateOne(query, {
            $set: {
              last_loggedIn: new Date().toISOString(),
            },
          });
          return res.send(result);
        }

        console.log("saving new user  info.........");
        console.log(userData);
        const result = await userCollection.insertOne(userData);

        res.status(201).json({
          success: true,
          message: "User saved successfully",
          result: result,
        });
      } catch (error) {
        res.status(500).json({ success: false, message: error.message });
      }
    });
    app.get("/user/role/:email", async (req, res) => {
      const email = req.params.email;
      const result = await userCollection.findOne({ email });
      res.send({ role: result?.role });
    });
    // get all users from database
    app.get("/users", async (req, res) => {
      const result = await userCollection.find().toArray();
      res.send(result);
    });
    // update user role and status for role defined
    app.patch("/user/admin/:id", async (req, res) => {
      const id = req.params.id;
      const { role, status, suspendReason, suspendFeedback } = req.body;
      const filter = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: {
          role: role,
          status: status,
          suspendReason: suspendReason,
          suspendFeedback: suspendFeedback,
        },
      };
      const result = await userCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    //Loans api
    app.get("/all-loans", async (req, res) => {
      const result = await loansCollection.find().toArray();
      res.send(result);
    });
    // for availabe loand
    app.get("/available-loans", async (req, res) => {
      const result = await loansCollection.find().limit(6).toArray();
      res.send(result);
    });
    app.post("/all-loans", async (req, res) => {
      const data = req.body;
      data.createdAt = new Date().toISOString();
      // console.log(data);
      //code deploy korar jonno test
      const result = await loansCollection.insertOne(data);
      res.send(result);
    });
    //for loan details
    app.get("/all-loans/:id", async (req, res) => {
      const { id } = req.params;
      const query = { _id: new ObjectId(id) };
      const result = await loansCollection.findOne(query);
      console.log(id);
      res.send(result);
    });
    // post method from application
    app.post("/application-loan", async (req, res) => {
      try {
        const loanData = req.body;
        console.log("Received:", loanData);

        // Example: Database e insert 
        const result = await applicationCollection.insertOne(loanData);

        res.status(201).send({
          success: true,
          message: "Loan Data Received",
          result: result,
        });
      } catch (error) {
        res.status(500).send({
          success: false,
          message: "Server Error",
        });
      }
    });
    app.get("/application-loan", async (req, res) => {
      const result = await applicationCollection.find().toArray();
      res.send(result);
    });
    app.get("/application-loan/my-application", async (req, res) => {
      try {
        const email = req.query.email;

        if (!email) {
          return res.status(400).send({ message: "Email is required" });
        }

        const query = { userEmail: email };
        const result = await applicationCollection.find(query).toArray();
        res.send(result);
      } catch (error) {
        console.error(error);
        res.status(500).send({ message: "Failed to fetch enrolls", error });
      }
    });

    // Get pending applications
    app.get("/application-loan/pending", async (req, res) => {
      const query = { status: "Pending" };
      const result = await applicationCollection.find(query).toArray();
      res.send(result);
    });

    // Get approved applications
    app.get("/application-loan/approved", async (req, res) => {
      const query = { status: "Approved" };
      const result = await applicationCollection.find(query).toArray();
      res.send(result);
    });

    // Update application status
    app.patch("/application-loan/status/:id", async (req, res) => {
      const id = req.params.id;
      const { status } = req.body;
      const filter = { _id: new ObjectId(id) };
      let updateDoc = {
        $set: {
          status: status,
        },
      };

      if (status === "Approved") {
        updateDoc.$set.approvedAt = new Date().toISOString();
      }

      const result = await applicationCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    //update admin loan data
    app.put("/all-loans/:id", async (req, res) => {
      const { id } = req.params;
      const data = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: data,
      };
      const result = loansCollection.updateOne(query, update);

      res.send(result);
    });
    //delete admin all loan
    app.delete("/all-loans/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const result = await loansCollection.deleteOne({
          _id: new ObjectId(id),
        });
        if (result.deletedCount === 1) {
          res.status(200).json({ message: "Course deleted successfully" });
        } else {
          res.status(404).json({ message: "Course not found 404" });
        }
      } catch (error) {
        res.status(500).json({ message: "Internal server error" });
      }
    });

    // Get specific user applications
    app.get("/application-loan/my-application/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email };
      const result = await applicationCollection.find(query).toArray();
      res.send(result);
    });
    // STRIPE PAYMENT Running
    const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

    // Create Payment Intent/Checkout Session
    app.post("/create-checkout-session", async (req, res) => {
      const { loanId, loanInfo, amount, email } = req.body;

      try {
        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: `Application Fee for Loan: ${loanInfo}`,
                },
                unit_amount: 1000, // $10.00 in cents for payment on stripe
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `http://localhost:5173/payment/success?session_id={CHECKOUT_SESSION_ID}&loanId=${loanId}`,
          cancel_url: `http://localhost:5173/payment/failed`,
          customer_email: email,
          metadata: {
            loanId: loanId,
            transactionId: "TXN_" + new Date().getTime(),
          },
        });

        res.json({ id: session.id, url: session.url });
      } catch (error) {
        console.error("Stripe Error:", error);
        res.status(500).send({ error: error.message });
      }
    });

    // Verify Payment and Update Database in case out
    app.post("/payment/success", async (req, res) => {
      const { sessionId, loanId } = req.body;

      try {
        const session = await stripe.checkout.sessions.retrieve(sessionId);

        if (session.payment_status === "paid") {
          const filter = { _id: new ObjectId(loanId) };
          const updateDoc = {
            $set: {
              applicationFee: "Paid",
              paymentDetails: {
                transactionId: session.payment_intent, 
                amount: session.amount_total / 100,
                currency: session.currency,
                paymentDate: new Date().toISOString(),
                email: session.customer_details.email,
                status: "succeeded",
              },
            },
          };
          const result = await applicationCollection.updateOne(
            filter,
            updateDoc
          );
          res.send({ success: true, result });
        } else {
          res
            .status(400)
            .send({ success: false, message: "Payment not verified" });
        }
      } catch (error) {
        console.error("Payment Verification Error:", error);
        res.status(500).send({ success: false, message: error.message });
      }
    });

    // Cancel My Application at Delete Method
    app.delete("/application-loan/my-application/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await applicationCollection.deleteOne(query);
      res.send(result);
    });

    // STRIPE PAYMENT END

    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
