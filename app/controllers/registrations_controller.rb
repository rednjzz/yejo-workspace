class RegistrationsController < ApplicationController
  allow_unauthenticated_access
  rate_limit to: 10, within: 3.minutes, only: :create, with: -> { redirect_to new_registration_path, alert: "잠시 후 다시 시도해주세요." }

  def new
    render inertia: 'authentication/register'
  end

  def create
    user = User.new(registration_params)

    if user.save
      start_new_session_for user
      redirect_to root_path
    else
      redirect_back_or_to new_registration_path, inertia: { errors: user.errors.messages }
    end
  end

  private

  def registration_params
    params.require(:registration).permit(:email_address, :password, :password_confirmation)
  end
end
