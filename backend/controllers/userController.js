const User = require('../models/User');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                subscription: user.subscription,
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('getUserProfile error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Activate subscription plan
// @route   POST /api/users/subscription
// @access  Private
const activateSubscription = async (req, res) => {
    try {
        const { plan, cardDetails } = req.body;

        // ✅ FIX: basic plan sends '0000000000000000' — allow it, skip card check
        const isBasic = plan === 'basic';

        if (!isBasic && (!cardDetails || cardDetails.replace(/\s+/g, '').length < 16)) {
            return res.status(400).json({ message: 'Invalid card details. Must be 16 digits.' });
        }

        // ✅ FIX: Validate plan value against allowed enum values
        const allowedPlans = ['basic', 'standard', 'premium'];
        if (!allowedPlans.includes(plan)) {
            return res.status(400).json({ message: `Invalid plan: ${plan}` });
        }

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.subscription = {
            plan: plan,
            startDate: new Date(),
            endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
            isActive: true,
        };

        if (!isBasic && cardDetails) {
            user.cardDetails = {
                last4: cardDetails.replace(/\s+/g, '').slice(-4),
                brand: 'MockCard',
            };
        }

        const updatedUser = await user.save();

        // ✅ FIX: Log what we're sending back so you can verify
        console.log('Subscription saved:', updatedUser.subscription);

        res.json({
            subscription: updatedUser.subscription,
            message: 'Subscription activated successfully',
        });

    } catch (error) {
        console.error('activateSubscription error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        console.error('getUsers error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user status block/unblock (Admin only)
// @route   PUT /api/users/:id/status
// @access  Private/Admin
const updateUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.status = user.status === 'blocked' ? 'active' : 'blocked';
            const updatedUser = await user.save();
            res.json(updatedUser);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('updateUserStatus error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUserProfile, activateSubscription, getUsers, updateUserStatus };