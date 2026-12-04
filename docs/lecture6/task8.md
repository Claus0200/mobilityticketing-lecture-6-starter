## Explain why one key containing only the route and date could not describe both trips' remaining seats.

Because two trips on the same route and date can have different remaining seat counts. Each trip needs its own key so Redis can track its availability independently.

## Explain the difference between a missing value and a stored zero.

Missing value means the key does not exist. Meanwhile 0 means Redis knows the trip has no remaining seats.

## Did the script reserve a seat in PostgreSQL, create a ticket or take a payment?

No, the script only changed a counter stored in Redis. It did not communicate with PostgreSQL, create a ticket or process a payment.

## Explain the difference between changing a Redis counter safely and completing a ticket purchase.

Changing a Redis counter safely means that the operation is atomic: Redis executes the script as one operation, preventing two concurrent requests from both taking the same remaining seat.

However completing a ticket purchase requires more steps. The application must also confirm the reservation in the database, create a ticket and process the payment. These operations must be coordinated so that a customer is not charged without receiving a ticket or given a ticket without a valid reservation.

A Redis counter alone cannot guarantee that the entire purchase process succeeds. It only protects the seat count stored in Redis.