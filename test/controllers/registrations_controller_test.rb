require "test_helper"

class RegistrationsControllerTest < ActionDispatch::IntegrationTest
  test "new" do
    get new_registration_path
    assert_response :success
  end

  test "create with valid params" do
    assert_difference("User.count", 1) do
      post registration_path, params: {
        registration: {
          email_address: "new@example.com",
          password: "password123",
          password_confirmation: "password123"
        }
      }
    end

    assert_redirected_to root_path
    assert cookies[:session_id]
  end

  test "create with invalid params - mismatched passwords" do
    assert_no_difference("User.count") do
      post registration_path, params: {
        registration: {
          email_address: "new@example.com",
          password: "password123",
          password_confirmation: "different"
        }
      }
    end

    assert_response :redirect
  end

  test "create with duplicate email" do
    existing_user = User.take

    assert_no_difference("User.count") do
      post registration_path, params: {
        registration: {
          email_address: existing_user.email_address,
          password: "password123",
          password_confirmation: "password123"
        }
      }
    end

    assert_response :redirect
  end
end
